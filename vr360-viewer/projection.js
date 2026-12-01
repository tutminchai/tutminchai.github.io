/* Equirectangular photos and videos. Yaw zero looks at the source center. */
(() => {
  'use strict';

  const rad = Math.PI / 180;
  const clamp = (number, low, high) => Math.max(low, Math.min(number, high));
  const fragment = `
    precision highp float;
    varying vec2 screen;
    uniform vec4 camera;
    uniform float yaw;
    uniform vec4 crop;
    uniform sampler2D panorama;
    const float pi = 3.141592653589793;
    void main() {
      vec2 plane = screen * camera.xy;
      vec3 ray = vec3(plane.x, plane.y * camera.z + camera.w, camera.z - plane.y * camera.w);
      float longitude = (abs(ray.x) + abs(ray.z) < 0.000001) ? 0.0 : atan(ray.x, ray.z);
      float u = fract(0.5 + (longitude + yaw) / (2.0 * pi));
      float v = 0.5 - asin(clamp(normalize(ray).y, -1.0, 1.0)) / pi;
      vec2 uv = (vec2(u, v) - crop.xy) / crop.zw;
      if (any(lessThan(uv, vec2(0.0))) || any(greaterThan(uv, vec2(1.0)))) {
        gl_FragColor = vec4(0.067, 0.09, 0.11, 1.0);
      } else {
        gl_FragColor = vec4(texture2D(panorama, uv).rgb, 1.0);
      }
    }`;
  const vertex = `
    attribute vec2 position;
    varying vec2 screen;
    void main() {
      screen = position;
      gl_Position = vec4(position, 0.0, 1.0);
    }`;

  function dimensions(image) {
    return [image.naturalWidth || image.videoWidth || image.width,
            image.naturalHeight || image.videoHeight || image.height];
  }

  function fittedSize(image, limit) {
    const [width, height] = dimensions(image);
    const scale = Math.min(1, limit / Math.max(width, height));
    return [Math.max(1, Math.round(width * scale)), Math.max(1, Math.round(height * scale))];
  }

  function makeGPU(canvas) {
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false });
    if (!gl) return null;
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, 'position');
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    const maxSize = Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE), 8192);
    let texture, staging, limit, textureWidth = 0, textureHeight = 0;
    const camera = gl.getUniformLocation(program, 'camera');
    const yaw = gl.getUniformLocation(program, 'yaw');
    const crop = gl.getUniformLocation(program, 'crop');
    return {
      clear() {
        if (texture) gl.deleteTexture(texture);
        texture = staging = null;
        textureWidth = textureHeight = 0;
      },
      setImage(region) {
        this.clear();
        texture = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, texture);
        for (const wrap of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, wrap, gl.CLAMP_TO_EDGE);
        for (const filter of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, filter, gl.LINEAR);
        gl.uniform4fv(crop, region);
        limit = maxSize;
      },
      update(image) {
        const [nativeWidth, nativeHeight] = dimensions(image);
        while (limit > 0 && !gl.isContextLost()) {
          const [w, h] = fittedSize(image, limit);
          let source = image;
          if (nativeWidth !== w || nativeHeight !== h) {
            staging ??= document.createElement('canvas');
            if (staging.width !== w) staging.width = w;
            if (staging.height !== h) staging.height = h;
            staging.getContext('2d', { alpha: false }).drawImage(image, 0, 0, w, h);
            source = staging;
          }
          if (textureWidth === w && textureHeight === h) {
            gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, source);
          } else {
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
          }
          if (gl.getError() === gl.NO_ERROR) {
            textureWidth = w;
            textureHeight = h;
            return;
          }
          if (Math.max(w, h) <= 1024) break;
          limit = Math.floor(Math.max(w, h) / 2);
        }
        throw new Error('裝置無法建立環景紋理');
      },
      render(width, height, aspect, angle, pitch, tangent) {
        if (canvas.width !== width || canvas.height !== height) {
          canvas.width = width;
          canvas.height = height;
        }
        gl.viewport(0, 0, width, height);
        gl.uniform4f(camera, aspect * tangent, tangent, Math.cos(pitch), Math.sin(pitch));
        gl.uniform1f(yaw, angle);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
    };
  }

  class SoftwareProjection {
    constructor(context) {
      this.context = context;
    }

    setImage(region) {
      this.sample = document.createElement('canvas');
      this.sampler = this.sample.getContext('2d', { alpha: false, willReadFrequently: true });
      this.region = region;
      this.mapKey = '';
    }

    update(image) {
      const [width, height] = fittedSize(image, 'videoWidth' in image ? 1280 : 4096);
      if (this.sample.width !== width || this.sample.height !== height) {
        this.sample.width = width;
        this.sample.height = height;
        this.mapKey = '';
      }
      this.width = width;
      this.height = height;
      this.sampler.drawImage(image, 0, 0, width, height);
      this.pixels = new Uint32Array(this.sampler.getImageData(0, 0, width, height).data.buffer);
    }

    render(width, height, aspect, angle, pitch, tangent) {
      if (!this.frame || this.frame.width !== width || this.frame.height !== height) {
        this.frame = this.context.createImageData(width, height);
        this.out = new Uint32Array(this.frame.data.buffer);
        this.longitude = new Float32Array(width * height);
        this.row = new Int32Array(width * height);
      }
      const [left, top, spanX, spanY] = this.region;
      const mapKey = [width, height, aspect, pitch, tangent].join('/');
      if (mapKey !== this.mapKey) {
        const cosine = Math.cos(pitch);
        const sine = Math.sin(pitch);
        for (let y = 0, index = 0; y < height; y++) {
          const v = (1 - 2 * (y + 0.5) / height) * tangent;
          const rayY = v * cosine + sine;
          const rayZ = cosine - v * sine;
          for (let x = 0; x < width; x++, index++) {
            const u = (2 * (x + 0.5) / width - 1) * aspect * tangent;
            const latitude = Math.atan2(rayY, Math.sqrt(u * u + rayZ * rayZ));
            this.longitude[index] = 0.5 + Math.atan2(u, rayZ) / (2 * Math.PI);
            const row = (0.5 - latitude / Math.PI - top) / spanY;
            this.row[index] = row < 0 || row > 1 ? -1 : Math.min(this.height - 1, Math.floor(row * this.height)) * this.width;
          }
        }
        this.mapKey = mapKey;
      }
      const shift = angle / (Math.PI * 2);
      for (let i = 0; i < this.out.length; i++) {
        const lng = this.longitude[i] + shift;
        const u = (lng - Math.floor(lng) - left) / spanX;
        const index = this.row[i];
        this.out[i] = index < 0 || u < 0 || u > 1 ? 0xff1c1711 : this.pixels[index + Math.min(this.width - 1, Math.floor(u * this.width))];
      }
      this.context.putImageData(this.frame, 0, 0);
    }
  }

  // A separate GPU surface permits switching backends after a lost WebGL context.
  class PanoRenderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.context = canvas.getContext('2d', { alpha: false });
      if (!this.context) throw new Error('無法啟動環景畫布');
      this.surface = document.createElement('canvas');
      this.lastView = [0, 0, 75];
      this.region = [0, 0, 1, 1];
      this.initGPU();
      this.surface.addEventListener('webglcontextlost', event => {
        event.preventDefault();
        this.useSoftware();
        this.render(...this.lastView);
      });
      this.surface.addEventListener('webglcontextrestored', () => {
        this.initGPU();
        if (this.image) this.setImage(this.image, this.region);
        this.render(...this.lastView);
      });
    }

    initGPU() {
      try { this.gpu = makeGPU(this.surface); }
      catch { this.gpu = null; }
    }

    useSoftware() {
      this.gpu?.clear();
      this.gpu = null;
      if (!this.software) this.software = new SoftwareProjection(this.context);
      if (this.image) this.software.setImage(this.region);
      this.frameDirty = true;
    }

    // Optional normalized [left, top, width, height] describes a cropped GPano.
    setImage(image, region = [0, 0, 1, 1]) {
      const [width, height] = dimensions(image);
      if (!(width > 0 && height > 0)) throw new Error('無法讀取媒體尺寸');
      this.image = image;
      this.video = 'videoWidth' in image ? image : null;
      this.region = region;
      this.frameDirty = true;
      this.lastFrame = undefined;
      if (this.gpu) {
        this.software = null;
        this.gpu.setImage(region);
      } else {
        this.useSoftware();
      }
      if (!this.video || this.video.readyState >= 2) this.updateFrame();
      else this.context.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }

    clear() {
      this.gpu?.clear();
      this.image = this.video = this.software = null;
      this.frameDirty = false;
      this.lastFrame = undefined;
      this.context.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }

    // A paused seek can deliver new pixels without a change to a frame counter.
    invalidateVideoFrame() {
      if (this.video) this.frameDirty = true;
    }

    updateFrame() {
      const frame = this.video?.getVideoPlaybackQuality?.().totalVideoFrames || this.video?.currentTime;
      if (!this.frameDirty && frame === this.lastFrame) return;
      if (this.gpu) {
        try { this.gpu.update(this.image); }
        catch { this.useSoftware(); }
      }
      if (!this.gpu) this.software.update(this.image);
      this.lastFrame = frame;
      this.frameDirty = false;
    }

    render(yawDegrees = 0, pitchDegrees = 0, verticalFovDegrees = 75) {
      this.lastView = [yawDegrees, pitchDegrees, verticalFovDegrees];
      if (!this.image) return;
      const cssWidth = this.canvas.clientWidth;
      const cssHeight = this.canvas.clientHeight;
      if (cssWidth < 1 || cssHeight < 1) return;
      if (this.video && this.video.readyState < 2) return;
      this.updateFrame();
      const maxPixels = this.gpu ? 5000000 : 260000;
      const scale = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(maxPixels / (cssWidth * cssHeight)));
      const width = Math.max(1, Math.round(cssWidth * scale));
      const height = Math.max(1, Math.round(cssHeight * scale));
      if (this.canvas.width !== width || this.canvas.height !== height) {
        this.canvas.width = width;
        this.canvas.height = height;
      }
      const args = [width, height, cssWidth / cssHeight, (yawDegrees % 360) * rad,
                    clamp(pitchDegrees, -90, 90) * rad, Math.tan(clamp(verticalFovDegrees, 5, 160) * rad / 2)];
      if (this.gpu) {
        this.gpu.render(...args);
        this.context.drawImage(this.surface, 0, 0);
      } else {
        this.software.render(...args);
      }
    }
  }

  window.PanoRenderer = PanoRenderer;
})();
