import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

function App() {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);

  const frameCount = 290;

  // Helper to format frame string, e.g. 1 -> 0001
  const currentFrame = index => (
    `/frames/frame_${index.toString().padStart(4, '0')}.jpg`
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";
    // Load all images
    const images = [];
    const airpods = {
      frame: 1
    };

    for (let i = 1; i <= frameCount; i++) {
      const img = new Image();
      img.src = currentFrame(i);
      images.push(img);
    }

    // Set canvas dimensions considering high DPI screens
    const setCanvasDimensions = () => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
    };
    
    setCanvasDimensions();

    const render = () => {
      if (images[Math.round(airpods.frame) - 1]) {
        const img = images[Math.round(airpods.frame) - 1];
        if (img.complete) {
          drawImageCover(context, img, canvas.width, canvas.height);
        } else {
          img.onload = () => {
            drawImageCover(context, img, canvas.width, canvas.height);
          }
        }
      }
    };

    // Render first frame when it loads
    images[0].onload = render;

    // Handle window resize
    const handleResize = () => {
      setCanvasDimensions();
      render();
    };
    window.addEventListener('resize', handleResize);

    // Create a GSAP Timeline with ScrollTrigger
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: containerRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: 2, // smooth scrubbing like the reference image
      }
    });

    // Helper function to return animation object
    function updateFrame(index) {
      return {
        frame: index,
        ease: "linear",
        onUpdate: render
      };
    }

    tl
      // Step 1: Fade out animate1 while going to frame 50
      .to(airpods, updateFrame(50), "first")
      .to(".animate1", { opacity: 0, ease: "linear" }, "first")

      // Step 2: Fade in animate2 while going to frame 90
      .to(airpods, updateFrame(90), "second")
      .to(".animate2", { opacity: 1, ease: "linear" }, "second")

      // Step 3: Fade out animate2 while going to frame 120
      .to(airpods, updateFrame(120), "third")
      .to(".animate2", { opacity: 0, ease: "linear" }, "third")

      // Step 4: Slide panel IN from the right (going to frame 150)
      .to(airpods, updateFrame(150), "fourth")
      .to(".panel", { x: "0%", ease: "power1.inOut" }, "fourth")

      // Step 4.5: Let the panel stay on screen while frames keep animating (going to frame 190)
      .to(airpods, updateFrame(190), "stayOpen")

      // Step 5: Slide panel OUT to the right (going to frame 220)
      .to(airpods, updateFrame(220), "fifth")
      .to(".panel", { x: "100%", ease: "power1.inOut" }, "fifth")

      // Step 6: Fade in animate3 while going to frame 240
      .to(airpods, updateFrame(240), "sixth")
      .to(".animate3", { opacity: 1, ease: "linear" }, "sixth")

      // Step 7: Fade out animate3 while going to frame 260
      .to(airpods, updateFrame(260), "seventh")
      .to(".animate3", { opacity: 0, ease: "linear" }, "seventh")

      // Step 8: Fade in animate4 while going to the end (frame 290)
      .to(airpods, updateFrame(frameCount), "eighth")
      .to(".animate4", { opacity: 1, ease: "linear" }, "eighth");

    return () => {
      window.removeEventListener('resize', handleResize);
      ScrollTrigger.getAll().forEach(t => t.kill());
    };
  }, []);

  // Function to draw image covering the canvas completely (object-fit: cover behavior)
  function drawImageCover(ctx, img, canvasWidth, canvasHeight) {
    const scaleX = canvasWidth / img.width;
    const scaleY = canvasHeight / img.height;
    const scale = Math.max(scaleX, scaleY);

    const newWidth = img.width * scale;
    const newHeight = img.height * scale;

    const offsetX = (canvasWidth - newWidth) / 2;
    const offsetY = (canvasHeight - newHeight) / 2;

    ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, offsetX, offsetY, newWidth, newHeight);
  }

  return (
    <div className="w-full bg-zinc-900 font-sans">
      
      {/* Glassmorphism Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-[100] bg-white/5 backdrop-blur-md border-b border-white/10 px-6 md:px-12 py-4 flex items-center justify-between text-white">
        <div className="text-xl font-bold tracking-widest uppercase">
          THP <span className="font-thin">Studio</span>
        </div>
        <div className="hidden md:flex items-center space-x-8 text-sm font-light tracking-widest uppercase text-zinc-300">
          <a href="#" className="hover:text-white transition-colors">Work</a>
          <a href="#" className="hover:text-white transition-colors">Studio</a>
          <a href="#" className="hover:text-white transition-colors">Journal</a>
          <a href="#" className="hover:text-white transition-colors">Contact</a>
        </div>
        <button className="md:hidden flex flex-col space-y-1.5 p-2">
          <span className="w-6 h-[1px] bg-white block"></span>
          <span className="w-6 h-[1px] bg-white block"></span>
        </button>
      </nav>

      <div
        ref={containerRef}
        className="parent relative w-full h-[800vh]"
      >
        <div className="w-full sticky top-0 left-0 h-screen overflow-hidden">
          <canvas
            ref={canvasRef}
            className="w-full h-screen block"
            id="canvas"
          />
          <div className="absolute animate1 z-[2] text-white flex flex-col items-center justify-center inset-0 w-full h-full text-center pointer-events-none">
            <h1 className="leading-[1.1] font-thin text-7xl md:text-9xl uppercase tracking-tight">
              &copy; 2024 THP STUDIO
            </h1>
            <h1 className="text-2xl md:text-4xl mt-6 tracking-widest font-light uppercase">
              CRAFTING MOTION
            </h1>
          </div>

          <div className="absolute animate2 z-[2] text-white flex flex-col items-start justify-end bottom-12 left-12 md:bottom-24 md:left-24 opacity-0 text-left pointer-events-none">
            <h1 className="leading-[1.1] font-medium text-6xl md:text-8xl uppercase">
              MAKING
            </h1>
            <h1 className="text-2xl md:text-3xl mt-2 text-zinc-300 font-light">
              Digital Experiences
            </h1>
          </div>

          <div className="w-full md:w-1/3 panel h-screen bg-white absolute right-0 top-0 z-[3] p-10 pt-24 text-black flex flex-col justify-between" style={{ transform: 'translateX(100%)' }}>
            <div>
              <h3 className="panelelem text-xl font-thin">&copy; 2024 THP STUDIO</h3>
              <p className="panelelem mt-10 text-xl font-light leading-relaxed">
                <span className="font-medium">Sculpting Architecture.</span><br/>
                Transforming visions into physical realities. Weaving structures that captivate and innovate. Exploring new possibilities with a focus on sustainable building. Crafting spaces that engage and elevate.
              </p>
              <button className="panelelem border border-zinc-500 px-4 py-2 font-thin mt-6 hover:bg-zinc-100 transition-colors">
                View Projects &rarr;
              </button>
            </div>

            <div className="panelelem mb-10">
              <h3 className="text-xl font-medium">Innovating Building</h3>
              <p className="text-sm mt-3 text-zinc-600 font-light leading-relaxed">
                Connecting ideas to foster creativity. Designing impactful spaces that resonate. Engineering structural solutions that stand the test of time.
              </p>
              <button className="bg-black text-white px-7 py-4 text-sm mt-6 font-thin uppercase tracking-widest hover:bg-zinc-800 transition-colors">
                Experience
              </button>
            </div>
          </div>

          <div className="absolute animate3 z-[2] text-white flex flex-col items-start justify-start top-24 left-12 md:top-32 md:left-24 opacity-0 text-left pointer-events-none">
            <h1 className="leading-[1] font-black text-6xl md:text-8xl uppercase tracking-tighter">
              WALKTHROUGHS
            </h1>
            <h1 className="text-3xl md:text-5xl mt-4 font-serif italic text-zinc-400">
              Immersive & Interactive
            </h1>
          </div>

          <div className="absolute animate4 z-[2] text-white flex flex-col items-end justify-center right-12 md:right-24 top-0 bottom-0 opacity-0 text-right pointer-events-none">
            <h1 className="leading-[1] font-bold text-6xl md:text-8xl uppercase tracking-wider text-transparent" style={{ WebkitTextStroke: "1px white" }}>
              BEYOND
            </h1>
            <h1 className="text-3xl md:text-5xl mt-4 text-white font-light">
              THE SCREEN
            </h1>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <section className="w-full py-24 bg-zinc-950 text-white relative z-10 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-12 md:gap-8">
            <div className="flex flex-col items-center md:items-start text-center md:text-left">
              <h2 className="text-5xl md:text-7xl font-bold bg-gradient-to-br from-white to-zinc-500 bg-clip-text text-transparent">
                250+
              </h2>
              <p className="mt-2 text-zinc-400 font-light tracking-wide uppercase text-sm md:text-base">Projects Delivered</p>
            </div>
            <div className="flex flex-col items-center md:items-start text-center md:text-left">
              <h2 className="text-5xl md:text-7xl font-bold bg-gradient-to-br from-white to-zinc-500 bg-clip-text text-transparent">
                40+
              </h2>
              <p className="mt-2 text-zinc-400 font-light tracking-wide uppercase text-sm md:text-base">Industry Awards</p>
            </div>
            <div className="flex flex-col items-center md:items-start text-center md:text-left">
              <h2 className="text-5xl md:text-7xl font-bold bg-gradient-to-br from-white to-zinc-500 bg-clip-text text-transparent">
                12
              </h2>
              <p className="mt-2 text-zinc-400 font-light tracking-wide uppercase text-sm md:text-base">Global Offices</p>
            </div>
            <div className="flex flex-col items-center md:items-start text-center md:text-left">
              <h2 className="text-5xl md:text-7xl font-bold bg-gradient-to-br from-white to-zinc-500 bg-clip-text text-transparent">
                99%
              </h2>
              <p className="mt-2 text-zinc-400 font-light tracking-wide uppercase text-sm md:text-base">Client Satisfaction</p>
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="w-full py-32 bg-zinc-900 text-white relative z-10">
        <div className="max-w-7xl mx-auto px-6 md:px-12 flex flex-col lg:flex-row gap-16 items-center">
          
          <div className="w-full lg:w-1/2">
            <h2 className="text-sm tracking-[0.2em] text-zinc-400 uppercase font-semibold mb-4">About THP Studio</h2>
            <h1 className="text-4xl md:text-6xl font-light leading-tight mb-8">
              We engineer <span className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-gray-200 to-gray-500">digital experiences</span> that defy expectations.
            </h1>
            <p className="text-lg text-zinc-400 font-light leading-relaxed mb-8">
              Since 2014, our multidisciplinary team of designers, engineers, and strategists have been pushing the boundaries of what is possible on the web. We don't just build websites; we craft immersive, interactive journeys that leave a lasting impact.
            </p>
            <button className="px-8 py-4 bg-white text-zinc-900 font-medium rounded-full hover:bg-zinc-200 transition-colors duration-300">
              Discover Our Work
            </button>
          </div>

          <div className="w-full lg:w-1/2 relative">
            <div className="aspect-square w-full max-w-md mx-auto bg-gradient-to-tr from-zinc-800 to-zinc-700 rounded-3xl overflow-hidden relative shadow-2xl">
              <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=2000&auto=format&fit=crop')] bg-cover bg-center mix-blend-overlay opacity-50"></div>
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-900/80 to-transparent"></div>
              <div className="absolute bottom-8 left-8 right-8">
                <p className="text-2xl font-light italic">"Innovation distinguishes between a leader and a follower."</p>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Footer */}
      <footer className="w-full bg-zinc-950 text-white pt-24 pb-12 relative z-10 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-20">
            <div className="md:col-span-2">
              <h2 className="text-3xl font-light mb-6">Let's build something <br/><span className="font-bold">extraordinary together.</span></h2>
              <a href="#" className="inline-block text-xl border-b border-zinc-500 pb-1 hover:text-zinc-300 hover:border-zinc-300 transition-colors">hello@thpstudio.com</a>
            </div>
            
            <div className="flex flex-col space-y-4">
              <h4 className="text-sm font-semibold tracking-widest uppercase text-zinc-500 mb-2">Navigation</h4>
              <a href="#" className="text-zinc-300 hover:text-white transition-colors">Home</a>
              <a href="#" className="text-zinc-300 hover:text-white transition-colors">Our Work</a>
              <a href="#" className="text-zinc-300 hover:text-white transition-colors">Studio</a>
              <a href="#" className="text-zinc-300 hover:text-white transition-colors">Contact</a>
            </div>
            
            <div className="flex flex-col space-y-4">
              <h4 className="text-sm font-semibold tracking-widest uppercase text-zinc-500 mb-2">Socials</h4>
              <a href="#" className="text-zinc-300 hover:text-white transition-colors">Instagram</a>
              <a href="#" className="text-zinc-300 hover:text-white transition-colors">Twitter</a>
              <a href="#" className="text-zinc-300 hover:text-white transition-colors">LinkedIn</a>
              <a href="#" className="text-zinc-300 hover:text-white transition-colors">Dribbble</a>
            </div>
          </div>
          
          <div className="flex flex-col items-center border-t border-white/10 pt-12">
            <h1 className="text-[12vw] leading-none font-black text-transparent bg-clip-text bg-gradient-to-b from-zinc-700 to-zinc-900 tracking-tighter select-none">
              THP STUDIO
            </h1>
            <div className="w-full flex flex-col md:flex-row justify-between items-center mt-8 text-sm text-zinc-600 font-light">
              <p>&copy; 2024 THP Studio. All rights reserved.</p>
              <div className="space-x-6 mt-4 md:mt-0">
                <a href="#" className="hover:text-zinc-400 transition-colors">Privacy Policy</a>
                <a href="#" className="hover:text-zinc-400 transition-colors">Terms of Service</a>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
