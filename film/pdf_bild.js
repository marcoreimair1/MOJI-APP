/* osascript -l JavaScript pdf_bild.js <pdf> <png> <hoehe> — erste Seite scharf aufrastern (sips tut es nur mit 72 dpi) */
ObjC.import('AppKit');
function run(a){
  const im=$.NSImage.alloc.initWithContentsOfFile(a[0]), h=+a[2], w=Math.round(h*im.size.width/im.size.height);
  const r=$.NSBitmapImageRep.alloc.initWithBitmapDataPlanesPixelsWidePixelsHighBitsPerSampleSamplesPerPixelHasAlphaIsPlanarColorSpaceNameBytesPerRowBitsPerPixel(null,w,h,8,4,true,false,$.NSDeviceRGBColorSpace,0,0);
  const c=$.NSGraphicsContext.graphicsContextWithBitmapImageRep(r); $.NSGraphicsContext.saveGraphicsState; $.NSGraphicsContext.setCurrentContext(c); c.setImageInterpolation($.NSImageInterpolationHigh);
  $.NSColor.whiteColor.set; $.NSRectFill($.NSMakeRect(0,0,w,h)); im.drawInRect($.NSMakeRect(0,0,w,h)); $.NSGraphicsContext.restoreGraphicsState;
  r.representationUsingTypeProperties($.NSBitmapImageFileTypePNG,$()).writeToFileAtomically(a[1],true); return w+'x'+h;
}
