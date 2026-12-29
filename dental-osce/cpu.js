// The same scene, camera and ray targets remain active without a WebGL context.
// This fallback uses a reciprocal-depth buffer and perspective-correct UVs.
import * as T from './vendor/three.module.js';

const encode=new Uint8Array(4096);
for(let i=0;i<encode.length;i++)encode[i]=Math.round(T.ColorManagement.fromWorkingColorSpace(
  new T.Color(i/4095,0,0),T.SRGBColorSpace).r*255);
const srgb=x=>encode[Math.min(4095,Math.max(0,x*4095|0))];

export function cpuRenderer(canvas){
 const ctx=canvas.getContext('2d',{alpha:false});
 let w,h,image,pixels,depth;
 const textures=new WeakMap();
 const worldView=new T.Matrix4(), normalMatrix=new T.Matrix3(), frustum=new T.Frustum();
 const eye=new T.Vector3(), point=new T.Vector3(), temp=new T.Vector3();
 const statics=[],opaque=[], transparent=[], sun=[], spots=[], sky=new T.Color(), ground=new T.Color();
 const ambient=new T.Color(), skyDiff=new T.Color();
 let previous='',savedPixels,savedDepth;
 let near,far,fx,fy,cx,cy,capacity=0;
 let X,Y,Z,Q,U,V,R,G,B,clip,px,py;
 let tex,opacity,alphaTest,repeatU,repeatV,depthTest,depthWrite,side;
 const poly=new Int32Array(4);
 function setSize(width,height){
   width=Math.max(1,Math.round(width));height=Math.max(1,Math.round(height));
   if(w===width&&h===height)return;
   canvas.width=w=width;canvas.height=h=height;
   previous='';savedPixels=savedDepth=null;
   image=ctx.createImageData?ctx.createImageData(w,h):{width:w,height:h,data:new Uint8ClampedArray(w*h*4)};
   pixels=image.data;depth=new Float32Array(w*h);
 }
 function allocate(size){
   if(size<=capacity)return;
   capacity=Math.max(4096,size);
   const f=()=>new Float32Array(capacity);
   X=f();Y=f();Z=f();Q=f();U=f();V=f();R=f();G=f();B=f();px=f();py=f();
   clip=new Uint8Array(capacity);
 }
 function texture(t){
   const img=t?.image;
   if(!img||!img.width||!img.height)return null;
   const old=textures.get(t);
   if(old?.version===t.version&&old.source===img)return old;
   try{
     const width=img.naturalWidth||img.width,height=img.naturalHeight||img.height;
     let data=img.data;
     if(!ArrayBuffer.isView(data)){
       const c=document.createElement('canvas');c.width=width;c.height=height;
       const dc=c.getContext('2d',{willReadFrequently:true});dc.drawImage(img,0,0);
       data=dc.getImageData(0,0,width,height).data;
     }
     const entry={width,height,data,version:t.version,source:img};
     textures.set(t,entry);return entry;
   }catch{return null}
 }
 // All triangles reaching this function have already been clipped to z >= near.
 function triangle(a,b,c){
   const ax=X[a],ay=Y[a], bx=X[b],by=Y[b], ex=X[c],ey=Y[c];
   const area=(by-ey)*(ax-ex)+(ex-bx)*(ay-ey);
   if(!area||(side&&area*side>0))return;
   const l=Math.max(0,Math.ceil(Math.min(ax,bx,ex))),r=Math.min(w-1,Math.floor(Math.max(ax,bx,ex)));
   if(l>r)return;
   const t=Math.max(0,Math.ceil(Math.min(ay,by,ey))),d=Math.min(h-1,Math.floor(Math.max(ay,by,ey)));
   if(t>d)return;
   const inverse=1/area, dx=(by-ey)*inverse, dy=(ex-bx)*inverse, sx=(ey-ay)*inverse, sy=(ax-ex)*inverse;
   const qa=Q[a],qb=Q[b],qc=Q[c],ra=R[a],rb=R[b],rc=R[c],ga=G[a],gb=G[b],gc=G[c],ba=B[a],bb=B[b],bc=B[c];
   const ua=U[a]*qa,ub=U[b]*qb,uc=U[c]*qc,va=V[a]*qa,vb=V[b]*qb,vc=V[c]*qc;
   const data=tex?.data,tw=tex?.width,th=tex?.height;
   const eps=-.000001;
   for(let y=t;y<=d;y++){
     let A=dx*(l-ex)+dy*(y-ey),D=sx*(l-ex)+sy*(y-ey),j=y*w+l;
     for(let x=l;x<=r;x++,j++,A+=dx,D+=sx){
       const C=1-A-D;
       if(A<eps||D<eps||C<eps)continue;
       const q=A*qa+D*qb+C*qc;
       if((depthTest&&q<depth[j])||q<far)continue;
       let red=A*ra+D*rb+C*rc,green=A*ga+D*gb+C*gc,blue=A*ba+D*bb+C*bc,alpha=opacity;
       if(data){
         let u=(A*ua+D*ub+C*uc)/q,v=(A*va+D*vb+C*vc)/q;
         if(repeatU)u-=Math.floor(u);
         if(repeatV)v-=Math.floor(v);
         const i=4*(Math.min(tw-1,Math.max(0,u*tw|0))+tw*Math.min(th-1,Math.max(0,v*th|0)));
         alpha*=data[i+3]/255;
         if(alpha<alphaTest||alpha<.001)continue;
         red*=data[i]/255;green*=data[i+1]/255;blue*=data[i+2]/255;
       }
       const k=j*4;
       if(depthWrite)depth[j]=q;
       if(alpha>=.999){
         pixels[k]=red;pixels[k+1]=green;pixels[k+2]=blue;
       }else{
         const blend=1-alpha;
         pixels[k]=pixels[k]*blend+red*alpha;pixels[k+1]=pixels[k+1]*blend+green*alpha;pixels[k+2]=pixels[k+2]*blend+blue*alpha;
       }
     }
   }
 }
 // Intersect a view-space edge with the near plane before perspective division.
 function cut(a,b,k){
   const u=(near-Z[a])/(Z[b]-Z[a]),v=1-u;
   X[k]=cx+fx*(px[a]*v+px[b]*u)/near;Y[k]=cy-fy*(py[a]*v+py[b]*u)/near;Q[k]=1/near;
   R[k]=R[a]*v+R[b]*u;G[k]=G[a]*v+G[b]*u;B[k]=B[a]*v+B[b]*u;
   U[k]=U[a]*v+U[b]*u;V[k]=V[a]*v+V[b]*u;
   return k;
 }
 function clipped(a,b,c,k){
   let n=0,prev=c;
   for(let index=0;index<3;index++){
     const next=index===0?a:index===1?b:c;
     if((Z[prev]<near)!==(Z[next]<near))poly[n++]=cut(prev,next,k++);
     if(Z[next]>=near)poly[n++]=next;
     prev=next;
   }
   if(n>=3)triangle(poly[0],poly[1],poly[2]);
   if(n===4)triangle(poly[0],poly[2],poly[3]);
 }
 function draw(o,m,start,count,camera){
   if(!m||m.visible===false||m.opacity<=0)return;
   const g=o.geometry,a=g.attributes,vertices=a.position.count;
   allocate(vertices+2);
   const p=a.position.array, normal=a.normal?.array, color=m.vertexColors?a.color:null, uv=a.uv?.array;
   const base=m.color,glow=m.emissive,energy=m.emissiveIntensity||0;
   const er=glow?glow.r*energy:0,eg=glow?glow.g*energy:0,eb=glow?glow.b*energy:0;
   const lit=!m.isMeshBasicMaterial&&!!normal;
   const wm=o.matrixWorld;
   const v=worldView.multiplyMatrices(camera.matrixWorldInverse,wm).elements;
   const mat=normalMatrix.getNormalMatrix(wm).elements;
   const world=wm.elements, both=m.side===T.DoubleSide;
   side=both?0:(m.side===T.BackSide?-1:1)*(wm.determinant()<0?-1:1);
   depthWrite=m.depthWrite!==false;depthTest=m.depthTest!==false;
   opacity=m.opacity;alphaTest=m.alphaTest||0;
   tex=uv?texture(m.map):null;
   if(tex&&m.map.matrixAutoUpdate)m.map.updateMatrix();
   const tx=tex?m.map.matrix.elements:null;
   repeatU=m.map?.wrapS===T.RepeatWrapping;repeatV=m.map?.wrapT===T.RepeatWrapping;
   const metallic=m.metalness||0;
   for(let i=0,j=0;i<vertices;i++,j+=3){
     const x=p[j],y=p[j+1],z=p[j+2];
     const u=px[i]=v[0]*x+v[4]*y+v[8]*z+v[12],s=py[i]=v[1]*x+v[5]*y+v[9]*z+v[13];
     const distance=Z[i]=-(v[2]*x+v[6]*y+v[10]*z+v[14]);
     const q=Q[i]=1/distance, xx=X[i]=cx+fx*u*q, yy=Y[i]=cy-fy*s*q;
     clip[i]=distance<near?16:(xx<0?1:xx>=w?2:0)|(yy<0?4:yy>=h?8:0)|(q<far?32:0);
     if(tx){
       const tu=uv[2*i],tv=uv[2*i+1];
       U[i]=tx[0]*tu+tx[3]*tv+tx[6];const tv2=tx[1]*tu+tx[4]*tv+tx[7];
       V[i]=m.map.flipY?1-tv2:tv2;
     }
     let lr=1,lg=1,lb=1;
     if(lit){
       const nx=normal[j],ny=normal[j+1],nz=normal[j+2];
       const dx=mat[0]*nx+mat[3]*ny+mat[6]*nz,dy=mat[1]*nx+mat[4]*ny+mat[7]*nz,dz=mat[2]*nx+mat[5]*ny+mat[8]*nz;
       let inv=1/Math.sqrt(dx*dx+dy*dy+dz*dz||1);
       let wx,wy,wz;
       if(both||spots.length){
         wx=world[12]+world[0]*x+world[4]*y+world[8]*z;
         wy=world[13]+world[1]*x+world[5]*y+world[9]*z;
         wz=world[14]+world[2]*x+world[6]*y+world[10]*z;
         if(both&&dx*(eye.x-wx)+dy*(eye.y-wy)+dz*(eye.z-wz)<0)inv=-inv;
       }
       const hemi=.5+.5*dy*inv;
       lr=ambient.r+skyDiff.r*hemi;lg=ambient.g+skyDiff.g*hemi;lb=ambient.b+skyDiff.b*hemi;
       for(let k=0;k<sun.length;k++){
         const light=sun[k],dot=Math.max(0,(dx*light.x+dy*light.y+dz*light.z)*inv);
         const weight=dot+metallic*dot*dot*dot*.62;
         lr+=light.r*weight;lg+=light.g*weight;lb+=light.b*weight;
       }
       for(let k=0;k<spots.length;k++){
         const s=spots[k],lx=s.x-wx,ly=s.y-wy,lz=s.z-wz,d2=lx*lx+ly*ly+lz*lz;
         if(d2>s.range2||d2===0)continue;
         const len=Math.sqrt(d2),cone=(lx*s.axis.x+ly*s.axis.y+lz*s.axis.z)/len;
         if(cone<=s.outer)continue;
         const edge=Math.min(1,(cone-s.outer)/s.soft);
         const falloff=(1-(d2/s.range2)**2)**2/Math.max(.01,len**s.decay);
         const weight=edge*edge*(3-2*edge)*falloff*Math.max(0,(dx*lx+dy*ly+dz*lz)*inv/len);
         lr+=s.r*weight;lg+=s.g*weight;lb+=s.b*weight;
       }
     }
     R[i]=srgb(base.r*(color?color.getX(i):1)*lr+er);
     G[i]=srgb(base.g*(color?color.getY(i):1)*lg+eg);
     B[i]=srgb(base.b*(color?color.getZ(i):1)*lb+eb);
   }
   const indices=g.index?.array,end=Math.min(start+count,indices?indices.length:vertices);
   for(let j=start;j<end;j+=3){
     const i0=indices?indices[j]:j,i1=indices?indices[j+1]:j+1,i2=indices?indices[j+2]:j+2;
     if(clip[i0]&clip[i1]&clip[i2])continue;
     if((clip[i0]|clip[i1]|clip[i2])&16)clipped(i0,i1,i2,vertices);
     else triangle(i0,i1,i2);
   }
 }
 function render(scene,camera){
   if(!pixels)setSize(canvas.width||640,canvas.height||360);
   scene.updateMatrixWorld();camera.updateWorldMatrix(true,false);
   eye.setFromMatrixPosition(camera.matrixWorld);
   frustum.setFromProjectionMatrix(worldView.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
   const projection=camera.projectionMatrix.elements;
   fx=.5*w*projection[0];fy=.5*h*projection[5];cx=.5*w*(1-projection[8])-.5;cy=.5*h*(1+projection[9])-.5;
   near=camera.near;far=1/camera.far;
   const bg=scene.background?.isColor?scene.background.getHex():0xdcf0f5;
   statics.length=opaque.length=transparent.length=sun.length=spots.length=0;
   sky.setRGB(0,0,0);ground.setRGB(0,0,0);ambient.setRGB(0,0,0);
   let illuminated=false;
   scene.traverseVisible(o=>{
     if(!o.layers.test(camera.layers))return;
     if(o.isLight){
       const light=o.color.clone().multiplyScalar(o.intensity/Math.PI);
       if(o.isHemisphereLight){
         sky.add(light);ground.add(o.groundColor.clone().multiplyScalar(o.intensity/Math.PI));
       }else if(o.isAmbientLight)ambient.add(light);
       else if(o.isDirectionalLight){
         point.setFromMatrixPosition(o.matrixWorld).sub(temp.setFromMatrixPosition(o.target.matrixWorld)).normalize();
         sun.push({x:point.x,y:point.y,z:point.z,r:light.r,g:light.g,b:light.b});
       }else if(o.isSpotLight&&o.intensity>0){
         point.setFromMatrixPosition(o.matrixWorld);const outer=Math.cos(o.angle);
         const axis=point.clone().sub(temp.setFromMatrixPosition(o.target.matrixWorld)).normalize();
         spots.push({x:point.x,y:point.y,z:point.z,r:light.r,g:light.g,b:light.b,axis,outer,
           soft:Math.max(.0001,Math.cos(o.angle*(1-o.penumbra))-outer),decay:o.decay,range2:o.distance**2||Infinity});
       }else return;
       illuminated=true;
     }else if(o.isMesh&&(!o.frustumCulled||frustum.intersectsObject(o))){
       const g=o.geometry;point.copy(g.boundingSphere?.center||o.position).applyMatrix4(o.matrixWorld);
       const z=point.distanceToSquared(eye);
       function push(m,start,count){
         if(m)(m.transparent?transparent:!o.matrixAutoUpdate&&m.depthWrite&&m.depthTest?statics:opaque).push({o,m,z,start,count});
       }
       if(Array.isArray(o.material)){
         for(const part of g.groups)push(o.material[part.materialIndex],part.start,part.count);
       }else push(o.material,g.drawRange.start,g.drawRange.count);
     }
   });
   if(!illuminated){
     sky.setRGB(.85,.87,.91);ground.setRGB(.48,.5,.54);
     sun.push({x:-.35,y:.71,z:.61,r:.57,g:.54,b:.51});
   }
   ambient.add(ground);skyDiff.copy(sky).sub(ground);
   // The clinic's fixed surfaces can be reused while the patient speaks,
   // the learner turns the cast, or the needle moves. Keep the depth plane.
   const signature=statics.length?JSON.stringify([bg,camera.matrixWorld.elements,projection,
     ambient,skyDiff,sun,spots,statics.map(({o,m})=>[o.id,o.matrixWorld.elements,m.version,m.map?.version,m.color])]):'';
   if(signature&&signature===previous){
     pixels.set(savedPixels);depth.set(savedDepth);
   }else{
     const r=bg>>16,g=bg>>8&255,b=bg&255;
     for(let i=0;i<pixels.length;i+=4){pixels[i]=r;pixels[i+1]=g;pixels[i+2]=b;pixels[i+3]=255}
     depth.fill(0);
     if(statics.length){
       statics.sort((a,b)=>a.o.renderOrder-b.o.renderOrder||a.z-b.z);
       for(const entry of statics)draw(entry.o,entry.m,entry.start,entry.count,camera);
       if(!savedPixels){savedPixels=new Uint8ClampedArray(pixels.length);savedDepth=new Float32Array(depth.length)}
       savedPixels.set(pixels);savedDepth.set(depth);
     }
     previous=signature;
   }
   opaque.sort((a,b)=>a.o.renderOrder-b.o.renderOrder||a.z-b.z);
   transparent.sort((a,b)=>a.o.renderOrder-b.o.renderOrder||b.z-a.z);
   for(const batch of [opaque,transparent])for(const entry of batch)draw(entry.o,entry.m,entry.start,entry.count,camera);
   ctx.putImageData(image,0,0);
 }
 return {domElement:canvas,setSize,render};
}
