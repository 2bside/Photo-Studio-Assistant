import AppKit
import Foundation

// Original transparent smoke overlay, generated locally.
let w = 1600, h = 1200
func hash(_ x: Int, _ y: Int) -> Double {
    var n = UInt64(bitPattern: Int64(x &* 374761393 &+ y &* 668265263))
    n = (n ^ (n >> 13)) &* 1274126177
    return Double((n ^ (n >> 16)) & 0xffff) / 65535
}
func noise(_ x: Double, _ y: Double) -> Double {
    let a = Int(floor(x)), b = Int(floor(y))
    var u = x - floor(x), v = y - floor(y)
    u = u*u*(3-2*u); v = v*v*(3-2*v)
    let p = hash(a,b)*(1-u) + hash(a+1,b)*u
    let q = hash(a,b+1)*(1-u) + hash(a+1,b+1)*u
    return p*(1-v)+q*v
}
func fbm(_ x: Double, _ y: Double) -> Double {
    var value = 0.0, amplitude = 0.52, xx = x, yy = y
    for _ in 0..<5 {
        value += amplitude * noise(xx,yy)
        let nx = 1.62*xx - 1.18*yy + 17
        yy = 1.18*xx + 1.62*yy + 9; xx = nx; amplitude *= 0.49
    }
    return value
}
let image = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: w, pixelsHigh: h,
    bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false,
    colorSpaceName: .deviceRGB, bytesPerRow: w*4, bitsPerPixel: 32)!
let bytes = image.bitmapData!
for y in 0..<h {
    let v = Double(y)/Double(h)
    for x in 0..<w {
        let u = Double(x)/Double(w)
        let wx = fbm(u*3.1+2, v*3.8+7)
        let wy = fbm(u*3.7+19, v*3.0+1)
        let px = u*7 + (wx-0.5)*3.8 + sin(v*10)*0.45
        let py = v*5 + (wy-0.5)*2.8
        let f = fbm(px*1.6,py*1.6)
        let wisps = max(0, 1-abs(f-0.53)*7)
        let center = 0.52 + 0.16*sin(v*7.0) + 0.08*sin(v*15)
        let width = 0.08 + 0.24*(1-v)
        let envelope = exp(-pow((u-center)/width,2))*min(1,v*8)*min(1,(1-v)*10)
        let alpha = min(0.82, envelope * (0.12+0.65*pow(wisps,2)) * (0.35+0.85*wx))
        let i=(y*w+x)*4
        bytes[i]=224; bytes[i+1]=230; bytes[i+2]=239; bytes[i+3]=UInt8(max(0,min(255,alpha*255)))
    }
}
try image.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath:"uxp/assets/fumo.png"))
