// Real solvers, small enough to run in the browser.
// 1) 3D solid FEA of the support (8-node bricks with incompatible modes, so bending is accurate)
// 2) steady heat flow across the cooling plate   3) time simulation of the spring and damper mount
const inv=(A,n)=>{const M=A.map((r,i)=>[...r,...Array.from({length:n},(_,j)=>+(i===j))]);for(let i=0;i<n;i++){let p=i;for(let r=i+1;r<n;r++)if(Math.abs(M[r][i])>Math.abs(M[p][i]))p=r;[M[i],M[p]]=[M[p],M[i]];const d=M[i][i];for(let j=0;j<2*n;j++)M[i][j]/=d;for(let r=0;r<n;r++)if(r!==i){const f=M[r][i];if(f)for(let j=0;j<2*n;j++)M[r][j]-=f*M[i][j]}}return M.map(r=>r.slice(n))};
const SG=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]];
function elastic(E,nu){const c=E/((1+nu)*(1-2*nu)),D=Array.from({length:6},()=>Array(6).fill(0));for(let i=0;i<3;i++)for(let j=0;j<3;j++)D[i][j]=c*(i===j?1-nu:nu);for(let i=3;i<6;i++)D[i][i]=c*(1-2*nu)/2;return D}
// strain-displacement at (x,y,z) in -1..1 for a brick of size a,b,c. 24 normal columns + 9 bending columns
function strain(x,y,z,a,b,c){const B=Array.from({length:6},()=>Array(33).fill(0)),put=(k,dx,dy,dz)=>{B[0][k]=dx;B[1][k+1]=dy;B[2][k+2]=dz;B[3][k]=dy;B[3][k+1]=dx;B[4][k+1]=dz;B[4][k+2]=dy;B[5][k]=dz;B[5][k+2]=dx};
  SG.forEach(([p,q,r],i)=>put(i*3,p*(1+q*y)*(1+r*z)/8*2/a,q*(1+p*x)*(1+r*z)/8*2/b,r*(1+p*x)*(1+q*y)/8*2/c));put(24,-2*x*2/a,0,0);put(27,0,-2*y*2/b,0);put(30,0,0,-2*z*2/c);return B}
function brick(a,b,c,D){const K=Array.from({length:33},()=>new Float64Array(33)),g=1/Math.sqrt(3),w=a*b*c/8;for(const x of[-g,g])for(const y of[-g,g])for(const z of[-g,g]){const B=strain(x,y,z,a,b,c),DB=D.map(r=>Array.from({length:33},(_,j)=>r.reduce((s,v,k)=>s+v*B[k][j],0)));for(let i=0;i<33;i++)for(let j=0;j<33;j++){let s=0;for(let k=0;k<6;k++)s+=B[k][i]*DB[k][j];K[i][j]+=s*w}}
  const aa=inv(Array.from({length:9},(_,i)=>Array.from({length:9},(_,j)=>K[24+i][24+j])),9),R=Array.from({length:9},(_,i)=>Array.from({length:24},(_,j)=>{let s=0;for(let k=0;k<9;k++)s-=aa[i][k]*K[24+k][j];return s}));
  return{R,Ke:Array.from({length:24},(_,i)=>Array.from({length:24},(_,j)=>{let s=K[i][j];for(let k=0;k<9;k++)s+=K[i][24+k]*R[k][j];return s}))}}
// lengths in metres, force in newtons, pushing down (-z) at the free end
export function solveBeam({L,b,t,E,nu=.33,F,mesh=[36,8,2]}){
  const[nx,ny,nz]=mesh,a=L/nx,bb=b/ny,c=t/nz,D=elastic(E,nu),{Ke,R}=brick(a,bb,c,D),id=(i,j,k)=>i*(ny+1)*(nz+1)+j*(nz+1)+k,nn=(nx+1)*(ny+1)*(nz+1),N=nn*3,bw=((ny+1)*(nz+1)+nz+2)*3+3;
  const A=new Float64Array(N*bw),f=new Float64Array(N),el=(i,j,k)=>[id(i,j,k),id(i+1,j,k),id(i+1,j+1,k),id(i,j+1,k),id(i,j,k+1),id(i+1,j,k+1),id(i+1,j+1,k+1),id(i,j+1,k+1)];
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)for(let k=0;k<nz;k++){const n=el(i,j,k);for(let p=0;p<24;p++){const P=n[p/3|0]*3+p%3;for(let q=0;q<24;q++){const Q=n[q/3|0]*3+q%3;if(Q<=P)A[P*bw+(P-Q)]+=Ke[p][q]}}}
  for(let j=0;j<=ny;j++)for(let k=0;k<=nz;k++)f[id(nx,j,k)*3+2]=-F*((j===0||j===ny)?.5:1)*((k===0||k===nz)?.5:1)/(ny*nz);
  const big=Ke[0][0]*1e8;for(let j=0;j<=ny;j++)for(let k=0;k<=nz;k++)for(let d=0;d<3;d++)A[(id(0,j,k)*3+d)*bw]+=big;
  for(let i=0;i<N;i++){const m0=Math.max(0,i-bw+1);for(let j=m0;j<=i;j++){let s=A[i*bw+i-j];for(let k=Math.max(m0,j-bw+1);k<j;k++)s-=A[i*bw+i-k]*A[j*bw+j-k];A[i*bw+i-j]=i===j?Math.sqrt(s):s/A[j*bw]}}
  const u=f;for(let i=0;i<N;i++){let s=u[i];for(let k=Math.max(0,i-bw+1);k<i;k++)s-=A[i*bw+i-k]*u[k];u[i]=s/A[i*bw]}for(let i=N-1;i>=0;i--){let s=u[i];for(let k=i+1;k<Math.min(N,i+bw);k++)s-=A[k*bw+k-i]*u[k];u[i]=s/A[i*bw]}
  const vm=new Float64Array(nn),sx=new Float64Array(nn),cnt=new Float64Array(nn),Bs=SG.map(([,y,z])=>strain(0,y,z,a,bb,c));
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)for(let k=0;k<nz;k++){const n=el(i,j,k),ue=new Float64Array(33);for(let p=0;p<24;p++)ue[p]=u[n[p/3|0]*3+p%3];for(let p=0;p<9;p++){let s=0;for(let q=0;q<24;q++)s+=R[p][q]*ue[q];ue[24+p]=s}
    for(let q=0;q<8;q++){const e=Bs[q].map(r=>r.reduce((s,v,m)=>s+v*ue[m],0)),s=D.map(r=>r.reduce((x,v,m)=>x+v*e[m],0));vm[n[q]]+=Math.sqrt(.5*((s[0]-s[1])**2+(s[1]-s[2])**2+(s[2]-s[0])**2)+3*(s[3]**2+s[4]**2+s[5]**2));sx[n[q]]+=s[0];cnt[n[q]]++}}
  for(let i=0;i<nn;i++){vm[i]/=cnt[i];sx[i]/=cnt[i]}
  let tip=0;for(let j=0;j<=ny;j++)tip-=u[id(nx,j,nz)*3+2]/(ny+1);const g=Math.round(nx/4),mid=sx[id(g,ny/2|0,nz)];
  return{u,vm,sx,mesh:[nx,ny,nz],id,L,b,t,nodes:nn,elements:nx*ny*nz,dof:N,tip,peak:Math.max(...vm),quarter:mid,quarterX:g*a,react:big*(()=>{let s=0;for(let j=0;j<=ny;j++)for(let k=0;k<=nz;k++)s+=u[id(0,j,k)*3+2];return-s})()}}
// plate cooled by air on both faces with a heat source patch in the middle
export function solvePlate({L,b,t,k,h,q,Ta,patch=.04}){
  const nx=Math.max(24,Math.round(L/.0035)),ny=Math.max(24,Math.round(b/.0035)),dx=L/nx,dy=b/ny,N=nx*ny,P=Math.min(patch,L*.98),Q=Math.min(patch,b*.98),w=new Float64Array(N);let tot=0;
  const cover=(i,d,S,p)=>Math.max(0,Math.min((i+1)*d,S/2+p/2)-Math.max(i*d,S/2-p/2))/d;for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const v=cover(i,dx,L,P)*cover(j,dy,b,Q);w[i*ny+j]=v;tot+=v}
  const gx=k*t*dy/dx,gy=k*t*dx/dy,gc=2*h*dx*dy,mul=(x,y)=>{for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const m=i*ny+j;let s=gc*x[m];if(i)s+=gx*(x[m]-x[m-ny]);if(i<nx-1)s+=gx*(x[m]-x[m+ny]);if(j)s+=gy*(x[m]-x[m-1]);if(j<ny-1)s+=gy*(x[m]-x[m+1]);y[m]=s}};
  const x=new Float64Array(N).fill(q/(2*h*L*b)),r=new Float64Array(N),y=new Float64Array(N);mul(x,y);for(let i=0;i<N;i++)r[i]=q*w[i]/tot-y[i];const p=r.slice();let rs=r.reduce((s,v)=>s+v*v,0);const end=rs*1e-16+1e-24;
  for(let n=0;n<4000&&rs>end;n++){mul(p,y);let d=0;for(let i=0;i<N;i++)d+=p[i]*y[i];const al=rs/d;let r2=0;for(let i=0;i<N;i++){x[i]+=al*p[i];r[i]-=al*y[i];r2+=r[i]*r[i]}const be=r2/rs;rs=r2;for(let i=0;i<N;i++)p[i]=r[i]+be*p[i]}
  let mx=-1e9,mn=1e9,av=0;for(let i=0;i<N;i++){x[i]+=Ta;mx=Math.max(mx,x[i]);mn=Math.min(mn,x[i]);av+=x[i]/N}return{T:x,nx,ny,L,b,t,patch,max:mx,min:mn,avg:av,out:(av-Ta)*2*h*L*b,cells:N}}
// base shakes with amplitude 1; returns the payload motion once it settles, plus the worst case while starting up
export function solveMount({m,k,z,f}){
  const wn=Math.sqrt(k/m),c=2*z*wn,W=2*Math.PI*f,run=(phase,dphase,T,dt,keep)=>{let x=0,v=0,pk=0;const out=[],acc=(x,v,t)=>-c*(v-dphase(t)*Math.cos(phase(t)))-wn*wn*(x-Math.sin(phase(t)));for(let t=0,n=0;t<T;t+=dt,n++){const a1=acc(x,v,t),v2=v+a1*dt/2,a2=acc(x+v*dt/2,v2,t+dt/2),v3=v+a2*dt/2,a3=acc(x+v2*dt/2,v3,t+dt/2),v4=v+a3*dt,a4=acc(x+v3*dt,v4,t+dt);x+=dt*(v+2*v2+2*v3+v4)/6;v+=dt*(a1+2*a2+2*a3+a4)/6;if(t>T*keep)pk=Math.max(pk,Math.abs(x));if(n%4===0)out.push([t,x,Math.sin(phase(t))])}return{pk,out}};
  const settle=Math.max(8/(z*wn),12/f),dt=1/(f*160),s=run(t=>W*t,()=>W,settle*1.3,dt,.8),S=4,up=run(t=>W*t*t/(2*S),t=>W*t/S,S,1/(f*120),0);return{ratio:s.pk,trace:s.out,start:up.pk,startTrace:up.out,fn:wn/2/Math.PI,settle}}
