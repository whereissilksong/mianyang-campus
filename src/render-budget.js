// Scale only rendered surfaces on touch devices. Collision and world units
// are independent of the number of pixels used to paint these surfaces.
export const handheld=typeof matchMedia==='function'&&(
 matchMedia('(pointer: coarse)').matches||
 (navigator.maxTouchPoints>0&&Math.min(screen.width,screen.height)<900))
export const lowMemory=handheld&&navigator.deviceMemory>0&&navigator.deviceMemory<=3
