'use client'





export default function Contact() {
  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden text-white">
      {/* EPIC video background */}
      <video
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover"
        src="/EPIC.mp4"
      />
      <div className="absolute inset-0 bg-black/70" />

        <div className="relative z-10 text-center px-6 max-w-lg">
         <p className="text-6xl mb-4">📬</p>
         <h1 className="text-4xl font-bold mb-3">Get in touch</h1>
         <p className="text-gray-300 mb-6">
           Have questions or feedback? Reach out through any of the methods below.
         </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center mb-6">
          <a
            href="mailto:jayswervez@proton.me"
            className="px-5 py-3 bamboo-button rounded-lg font-semibold"
          >
            📧 Email us
          </a>
          <a
            href="/"
            className="px-5 py-3 bamboo-button-ghost border border-white/30 rounded-lg font-semibold"
          >
            ← Back home
          </a>
        </div>
         <div className="space-y-3 text-left text-sm text-gray-300">
           <p className="font-semibold text-gray-200">Social media</p>
           <div className="grid gap-2 sm:grid-cols-2">
             <div className="rounded-xl border border-white/10 bg-white/5 p-4">
               <p className="text-sm text-blue-200">Email</p>
               <a href="mailto:jayswervez@proton.me" className="text-gray-400 hover:text-white transition-colors">jayswervez@proton.me</a>
             </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                <p className="text-sm text-cyan-300">Discord</p>
                <a href="https://discord.com/users/lilmera" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white transition-colors">lilmera</a>
              </div>
           </div>
         </div>
      </div>
    </div>
  )
}
