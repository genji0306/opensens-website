'use strict';

DLKit.register('vessel',{standard:'simple',build(K,size){
  const body=new THREE.Group(),r=size.w/2,h=size.h;
  const band=(radius,base,height,material,top=radius)=>
    body.add(K.cyl(radius*r,height*h,material,0,base*h,0,null,top*r));
  band(.94,0,.06,K.M.graphite());
  band(1,.06,.035,K.M.steel());
  band(.94,.095,.68,K.M.glass());
  band(1,.775,.04,K.M.steel());
  band(.94,.815,.09,K.M.shell(),.48);
  band(.42,.905,.025,K.M.rubber());
  band(.49,.93,.07,K.M.graphite());
  return body;
}});
