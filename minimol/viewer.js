// Orthographic ball-and-stick rendering of RDKit conformers. Surface depth and
// cylinder shading are recomputed while dragging. No network or WebGL required.
function viewer(canvas, change) {
  const c=canvas.getContext("2d");
  let idx=0, pitch=.54, yaw=-.31, roll=.20, drag=null;
  function render(){
    const {atoms,bonds}=LAB.examples[idx];
    const dpr=Math.min(Math.max(devicePixelRatio||1,1.5),2),w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    canvas.width=w*dpr; canvas.height=h*dpr; c.scale(dpr,dpr);
    const rot=(x,y,a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)];
    let points=atoms.map(([s,x,y,z])=>{
      [x,y]=rot(x,y,roll);[y,z]=rot(y,z,pitch);[x,z]=rot(x,z,yaw);
      return {x,y,z,s,r:s==="H"?.36:s==="C"?.62:.59};
    });
    const bounds=k=>[Math.min(...points.map(p=>p[k]-p.r)),Math.max(...points.map(p=>p[k]+p.r))];
    const [l,r]=bounds("x"),[t,b]=bounds("y");
    const scale=Math.min(w*.93/(r-l),h*.91/(b-t),w*.17);
    for(const p of points){p.x=w/2+scale*(p.x-(l+r)/2);p.y=h/2+scale*(p.y-(b+t)/2);p.r*=scale}
    // Orthographic depth buffer. Intersect rays with spheres and finite
    // cylinders so bonds disappear inside atoms even at steep angles.
    const W=canvas.width,H=canvas.height,buffer=c.createImageData(W,H);
    const depth=new Float32Array(W*H).fill(-Infinity),pixels=buffer.data;
    const rgb={C:[53,65,88],N:[36,79,244],O:[252,84,48],H:[229,237,251],bond:[156,176,207]};
    for(const p of points){p.x*=dpr;p.y*=dpr;p.z*=scale*dpr;p.r*=dpr}
    function paint(i,z,nx,ny,nz,pal,occlusion=1){
      if(z<=depth[i])return;
      depth[i]=z;
      const light=Math.max(0,-.44*nx-.57*ny+.69*nz);
      const reflection=Math.max(0,-.24*nx-.31*ny+.92*nz);
      const glint=145*reflection**48+39*reflection**7+21*(1-nz)**3;
      const diffuse=(.46+.56*light-.08*ny)*occlusion;
      for(let j=0;j<3;j++)pixels[4*i+j]=pal[j]*diffuse+glint;
      pixels[4*i+3]=255;
    }
    for(const [a,b] of bonds){
      const p=points[a],q=points[b],dx=q.x-p.x,dy=q.y-p.y,dz=q.z-p.z;
      const span=dx*dx+dy*dy,len=Math.sqrt(span+dz*dz);
      if(span<1e-5)continue;
      const r=scale*dpr*(p.s==="H"||q.s==="H"?.125:.17);
      const left=Math.max(0,Math.floor(Math.min(p.x,q.x)-r)),right=Math.min(W,Math.ceil(Math.max(p.x,q.x)+r));
      const top=Math.max(0,Math.floor(Math.min(p.y,q.y)-r)),bottom=Math.min(H,Math.ceil(Math.max(p.y,q.y)+r));
      for(let y=top;y<bottom;y++)for(let x=left;x<right;x++){
        const X=x-p.x,Y=y-p.y,side=X*dy-Y*dx,disc=r*r-side*side/span;
        if(disc<0)continue;
        const z=(X*dx+Y*dy)*dz/span+Math.sqrt(disc/span)*len;
        const u=(X*dx+Y*dy+z*dz)/(len*len);
        if(u<0||u>1)continue;
        paint(y*W+x,p.z+z,(X-u*dx)/r,(Y-u*dy)/r,(z-u*dz)/r,rgb.bond,.62+.38*Math.sin(Math.PI*u));
      }
    }
    for(const {x,y,z,r,s} of points){
      for(let v=Math.max(0,Math.floor(y-r));v<Math.min(H,y+r);v++){
        for(let u=Math.max(0,Math.floor(x-r));u<Math.min(W,x+r);u++){
          const nx=(u-x)/r,ny=(v-y)/r,d=1-nx*nx-ny*ny;
          if(d<0)continue;
          const nz=Math.sqrt(d);
          paint(v*W+u,z+nz*r,nx,ny,nz,rgb[s]);
        }
      }
    }
    c.putImageData(buffer,0,0);
  }
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]};
  canvas.onlostpointercapture=()=>drag=null;
  canvas.onpointermove=e=>{if(!drag)return;yaw+=(e.clientX-drag[0])*.009;pitch+=(e.clientY-drag[1])*.009;drag=[e.clientX,e.clientY];render()};
  canvas.onkeydown=e=>{
    if(!e.key.startsWith("Arrow"))return;
    e.preventDefault();pitch+=({ArrowUp:-.15,ArrowDown:.15}[e.key]||0);
    yaw+=({ArrowLeft:-.15,ArrowRight:.15}[e.key]||0);render();
  };
  const observer=new ResizeObserver(render);observer.observe(canvas);
  function show(n){idx=(n+LAB.examples.length)%LAB.examples.length;pitch=.54;yaw=-.31;roll=.20;change(idx);render()}
  show(0);
  return {advance:n=>show(idx+n),reset:()=>show(idx),stop:()=>observer.disconnect()};
}
