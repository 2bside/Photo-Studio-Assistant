import AppKit
import CoreGraphics
import Foundation
for theme in ["dark","light"] {
    for size in [23,46] {
        let c=CGContext(data:nil,width:size,height:size,bitsPerComponent:8,bytesPerRow:size*4,space:CGColorSpaceCreateDeviceRGB(),bitmapInfo:CGImageAlphaInfo.premultipliedLast.rawValue)!
        let scale=CGFloat(size)/23
        c.scaleBy(x:scale,y:scale)
        let ink = theme == "dark" ? CGColor(red:0.57,green:0.88,blue:0.77,alpha:1) : CGColor(red:0.10,green:0.35,blue:0.27,alpha:1)
        c.setStrokeColor(ink);c.setLineWidth(1.7)
        c.strokeEllipse(in:CGRect(x:2.5,y:2.5,width:18,height:18))
        c.setLineWidth(1.3)
        for i in 0..<6 {
            let a=CGFloat(i)*CGFloat.pi/3
            let b=a+CGFloat.pi/3
            c.move(to:CGPoint(x:11.5+4*cos(a),y:11.5+4*sin(a)))
            c.addLine(to:CGPoint(x:11.5+8*cos(b),y:11.5+8*sin(b)))
            c.strokePath()
        }
        let png=NSBitmapImageRep(cgImage:c.makeImage()!).representation(using:.png,properties:[:])!
        try png.write(to:URL(fileURLWithPath:"uxp/icons/\(theme)@\(size/23)x.png"))
    }
}
