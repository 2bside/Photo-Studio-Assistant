import AppKit
import CoreGraphics
import Foundation

// Original procedural overlays. Run from the project directory on macOS.
let width = 2400, height = 1600
var seed: UInt64 = 821734
func randomUnit() -> CGFloat {
    seed = 2862933555777941757 &* seed &+ 3037000493
    return CGFloat((seed >> 33) & 0x7fffffff) / CGFloat(0x7fffffff)
}
func glow(_ ctx: CGContext, x: CGFloat, y: CGFloat, radius: CGFloat, alpha: CGFloat, warm: Bool = false) {
    let c = warm ? CGColor(red: 1, green: 0.73, blue: 0.43, alpha: alpha) : CGColor(red: 0.82, green: 0.91, blue: 1, alpha: alpha)
    let gradient = CGGradient(colorsSpace: CGColorSpaceCreateDeviceRGB(), colors: [c, c.copy(alpha: 0)!] as CFArray, locations: [0,1])!
    ctx.drawRadialGradient(gradient, startCenter: CGPoint(x:x,y:y), startRadius: 0, endCenter: CGPoint(x:x,y:y), endRadius: radius, options: [])
}
for effect in ["polvere","pioggia","luce"] {
    let ctx = CGContext(data: nil, width: width, height: height, bitsPerComponent: 8, bytesPerRow: width*4, space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
    if effect == "polvere" {
        for _ in 0..<650 {
            let x=randomUnit()*CGFloat(width), y=randomUnit()*CGFloat(height)
            let r=0.8+pow(randomUnit(),3)*13
            glow(ctx,x:x,y:y,radius:r,alpha:0.10+randomUnit()*0.55,warm:true)
        }
    } else if effect == "pioggia" {
        for _ in 0..<1500 {
            let x=randomUnit()*CGFloat(width), y=randomUnit()*CGFloat(height)
            let length=8+randomUnit()*48
            ctx.setStrokeColor(CGColor(red:0.78,green:0.88,blue:1,alpha:0.10+randomUnit()*0.38))
            ctx.setLineWidth(0.7+randomUnit()*1.7)
            ctx.move(to:CGPoint(x:x,y:y));ctx.addLine(to:CGPoint(x:x+length*0.22,y:y-length));ctx.strokePath()
        }
    } else {
        glow(ctx,x:CGFloat(width)*0.20,y:CGFloat(height)*0.75,radius:CGFloat(width)*0.42,alpha:0.62,warm:true)
        glow(ctx,x:CGFloat(width)*0.20,y:CGFloat(height)*0.75,radius:80,alpha:0.8,warm:true)
        for i in 1...8 {
            let t=CGFloat(i)/8
            glow(ctx,x:CGFloat(width)*(0.20+0.65*t),y:CGFloat(height)*(0.75-0.50*t),radius:12+t*65,alpha:0.13,warm:true)
        }
    }
    let image=NSBitmapImageRep(cgImage:ctx.makeImage()!)
    let data=image.representation(using:.png,properties:[:])!
    try data.write(to:URL(fileURLWithPath:"uxp/assets/\(effect).png"))
}
