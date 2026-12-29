/*
 * Compact mesh data for the dental operatory. Dimensions are in metres, Y up.
 * Geometry and texture data are derived from ChiMei_Dental_Real.glb. The
 * original vertex AO is retained. Do not apply another axis conversion.
 */
import * as T from './vendor/three.module.js';
const spec = {"parts":[["alloy",44742,72868],["chair",12293,22075],["chrome",11510,19744],["glass",7125,11608],["luminous",4464,5996],["map0",6497,12847],["map1",18501,27605],["map2",24,12],["map3",4,2],["map4",4,2],["map5",8,4],["map6",96,94],["map7",4,2],["map8",4,2],["map9",24,12],["matte",17312,23422],["satin",64997,110924],["satin",4248,8492],["soft",39572,69138]],"palette":[[1,1,1],[0.226966,0.274677,0.300544],[0.806952,0.775822,0.701102],[0.658375,0.665387,0.62396],[0.116971,0.099899,0.084376],[0.745404,0.896269,1],[0.879622,0.838799,0.775822],[0.955973,0.955973,0.879622],[0.122139,0.162029,0.191202],[0.450786,0.617207,0.637597],[0.300544,0.456411,0.502886],[0.381326,0.42869,0.439657],[0.871367,0.904661,0.896269],[0.283149,0.417885,0.456411],[0.052861,0.056128,0.068478],[0.630757,0.701102,0.723055],[0.768151,0.799103,0.775822],[0.921582,0.964686,1],[0.371238,0.417885,0.434154],[0.708376,0.745404,0.768151],[0.016807,0.023153,0.030713],[0.064803,0.467784,0.278894],[0.008568,0.011612,0.015996],[1,1,1],[1,1,1],[0.871367,0.341914,0.016807],[0.973445,0.48515,0.008023],[1,1,1],[0.783538,0.238398,0.262251],[0.016807,0.07036,0.198069],[0.082283,0.099899,0.111932],[0.030713,0.104616,0.130136],[0.011612,0.318547,0.40724],[0.006049,0.184475,0.246201],[0.042311,0.174647,0.254152],[0.921582,0.930111,0.863157],[0.003677,0.006512,0.012286],[0.930111,0.982251,1],[0.287441,0.386429,0.439657],[0.0185,0.258183,0.630757],[0.234551,0.341914,0.520996],[0.274677,0.610496,0.822786],[1,1,1],[1,1,1],[1,1,1],[0.05448,0.745404,0.496933],[0.040915,0.059511,0.076185],[1,1,1],[0.434154,0.473531,0.462077],[0.854993,0.871367,0.814847],[0.371238,0.672443,0.838799],[0.491021,0.564712,0.57758],[0.165132,0.473531,0.679542],[0.871367,0.930111,0.973445],[0.155926,0.219526,0.238398],[0.000834,0.309469,0.266356],[0.250158,0.496933,0.564712],[0.783538,0.863157,0.904661],[0.83077,0.879622,0.863157],[0.938686,0.921582,0.871367],[1,1,1],[0.896269,0.822786,0.708376],[0.665387,0.246201,0.223228],[0.708376,0.806952,0.846873],[1,1,1],[1,1,1]],"count":2,"size":4724048,"images":["terrazzo","ash","label","desktop","monitor","lcd","clock","glove","spray","tag","terrazzo-n","ash-n"]};
const roomBase = new URL('./room/', import.meta.url);
const addr = name => new URL(name,roomBase).href;
async function shell() {
  const segments = await Promise.all(Array.from({length:spec.count},async (_,i) => {
    const r = await fetch(addr('shell'+i+'.bin'));
    if(!r.ok) throw Error('無法取得診間模型 ('+r.status+')');
    return r.arrayBuffer();
  }));
  if(!globalThis.DecompressionStream) throw Error('請使用較新版本的瀏覽器載入 3D 診間。');
  const stream = new Blob(segments).stream().pipeThrough(new DecompressionStream('gzip'));
  const decoded = new Uint8Array(await new Response(stream).arrayBuffer());
  if(decoded.length !== spec.size) throw Error('診間模型資料不完整');
  return decoded;
}

// Each low/high byte is stored as a separate plane for efficient compression.
// Integrating the signed deltas in 16-bit arithmetic reconstructs each channel.
function unpack(bytes) {
  let offset=0;
  function decode16(count,channels) {
    const out=new Uint16Array(count*channels);
    for(let c=0;c<channels;c++){
      const a=offset, b=a+count;
      let last=0;
      for(let j=0, i=c;j<count;j++,i+=channels){
        const code=bytes[a+j]|(bytes[b+j]<<8);
        last=(last+((code>>>1)^-(code&1)))&65535;
        out[i]=last;
      }
      offset+=count*2;
    }
    return out;
  }
  function plane(count) {
    const start=offset;
    offset+=count;
    return bytes.subarray(start,offset);
  }
  const list=[];
  for(const [family,count,triangles] of spec.parts) {
    const q=decode16(count,3), ox=plane(count), oy=plane(count);
    const shade=plane(count), hues=plane(count);
    const pos=new Float32Array(3*count), normals=new Int8Array(3*count), rgb=new Uint8Array(3*count);
    for(let j=0,k=0;j<count;j++,k+=3) {
      pos[k]=q[k]/9000-3.6;
      pos[k+1]=q[k+1]/21000-.3;
      pos[k+2]=q[k+2]/9000-3.7;
      // Unfold octahedral normals and normalize once at load time.
      let x=(ox[j]<<24)>>24,y=(oy[j]<<24)>>24;
      const z=127-Math.abs(x)-Math.abs(y);
      if(z<0){
        x+=x<0?-z:z;
        y+=y<0?-z:z;
      }
      const scale=127/Math.hypot(x,y,z);
      normals[k]=Math.round(x*scale);
      normals[k+1]=Math.round(y*scale);
      normals[k+2]=Math.round(z*scale);
      const c=spec.palette[hues[j]];
      const ao=family==='luminous'?255:shade[j];
      rgb[k]=Math.round(ao*c[0]);rgb[k+1]=Math.round(ao*c[1]);rgb[k+2]=Math.round(ao*c[2]);
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.BufferAttribute(pos,3));
    geo.setAttribute('normal',new T.BufferAttribute(normals,3,true));
    geo.setAttribute('color',new T.BufferAttribute(rgb,3,true));
    if(family.startsWith('map')){
      const quantUV=decode16(count,2),uv=new Float32Array(count*2);
      for(let j=0;j<uv.length;j++)uv[j]=quantUV[j]/6900-4.5;
      geo.setAttribute('uv',new T.BufferAttribute(uv,2));
    }
    geo.setIndex(new T.BufferAttribute(decode16(triangles,3),1));
    geo.computeBoundingSphere();
    list.push([family,geo]);
  }
  if(offset!==bytes.length)throw Error('診間模型版本與載入器不符');
  return list;
}

async function textures() {
  const loader=new T.TextureLoader();
  return Promise.all(spec.images.map(async (name,i) => {
    const normal=i>=10;
    const t=await loader.loadAsync(addr(name+'.png'));
    t.name=name;
    t.flipY=false;
    t.colorSpace=normal?T.NoColorSpace:T.SRGBColorSpace;
    // Only the two grain maps tile. Display faces have distinct edge pixels.
    if(i<2||normal) t.wrapS=t.wrapT=T.RepeatWrapping;
    if(!normal) t.anisotropy=i>=3&&i<=6?4:2;
    return t;
  }));
}
function surface(family,textures) {
  const id=family.startsWith('map')?Number(family.slice(3)):-1;
  const settings={vertexColors:true,side:T.DoubleSide};
  if(id>=0) settings.map=textures[id];
  if([3,4,5].includes(id)||family==='luminous') {
    // Keep the monitor, desktop and device LCD legible at all viewing angles.
    return new T.MeshBasicMaterial({...settings,vertexColors:family==='luminous',toneMapped:false});
  }
  const [roughness,metalness]=({
    chrome:[.21,.26], alloy:[.33,.18], glass:[.32,.04], satin:[.33,.04],
    chair:[.38,.025], matte:[.73,0], soft:[.54,.01], map0:[.34,.018], map1:[.38,0]
  })[family]||[.45,0];
  settings.roughness=roughness;
  settings.metalness=metalness;
  if(id===0||id===1){
    settings.normalMap=textures[10+id];
    settings.normalScale=new T.Vector2(.40,-.40);
  }
  return new T.MeshStandardMaterial(settings);
}

/** Fetch a fresh, independently disposable group. Lighting belongs to the host. */
export async function loadClinic() {
  const [parts,maps]=await Promise.all([shell().then(unpack), textures()]);
  const group=new T.Group();
  group.name='ChiMei_Dental_Real';
  const mats=new Map();
  for(const [key,geo] of parts) {
    if(!mats.has(key))mats.set(key,surface(key,maps));
    const mesh=new T.Mesh(geo,mats.get(key));
    mesh.name=key.startsWith('map')?spec.images[+key.slice(3)]:key;
    mesh.matrixAutoUpdate=false;
    mesh.receiveShadow=true;
    mesh.frustumCulled=true;
    group.add(mesh);
  }
  return group;
}
