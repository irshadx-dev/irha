"use client";

import { motion, useScroll, useSpring } from "framer-motion";
import { ChangeEvent, useEffect, useState } from "react";
import memories from "../data/memories.json";

const reveal = {
  initial: { opacity: 0, y: 38 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.85, ease: [0.22, 1, 0.36, 1] as const },
};

function Heart({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 20.5S3.5 15.4 3.5 8.8A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 8.5 1.2c0 6.6-8.5 11.7-8.5 11.7Z" />
    </svg>
  );
}

function resizePhoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read this photo"));
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => reject(new Error("Could not open this photo"));
      image.onload = () => {
        const maxSide = 1600;
        const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);
        canvas.getContext("2d")?.drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.86));
      };
      image.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

function PhotoPlaceholder({ id, label, engagement = false }: { id: string; label: string; engagement?: boolean }) {
  const [photo, setPhoto] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const storageKey = `our-story-photo-${id}`;

  useEffect(() => setPhoto(window.localStorage.getItem(storageKey)), [storageKey]);

  const addPhoto = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setIsLoading(true);
    try {
      const resized = await resizePhoto(file);
      window.localStorage.setItem(storageKey, resized);
      setPhoto(resized);
    } catch {
      window.alert("That photo could not be added. Please try a JPG, PNG, or WebP image.");
    } finally {
      setIsLoading(false);
      event.target.value = "";
    }
  };

  const removePhoto = () => {
    window.localStorage.removeItem(storageKey);
    setPhoto(null);
  };

  return (
    <div className={`photo-placeholder ${photo ? "has-photo" : ""} ${engagement ? "engagement-photo" : ""}`}>
      {photo && <img src={photo} alt={label} />}
      <div className="photo-glow" />
      {!photo && <div className="monogram" aria-hidden="true">
        <span>Z</span><i>&amp;</i><span>A</span>
      </div>}
      {!photo && <div className="photo-label">
        <span className="camera-icon">⌁</span>
        <span>{label}</span>
        <small>{isLoading ? "Preparing your photo…" : "Choose a memory from your device"}</small>
      </div>}
      <div className={`photo-actions ${photo ? "photo-actions-visible" : ""}`}>
        <label className="photo-upload-button">
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={addPhoto} disabled={isLoading} />
          <span>{photo ? "Change photo" : "Add your photo"}</span>
        </label>
        {photo && <button type="button" className="photo-remove-button" onClick={removePhoto}>Remove</button>}
      </div>
      {engagement && !photo && <div className="ring" aria-hidden="true"><span>✦</span></div>}
    </div>
  );
}

export default function Home() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });

  const scrollToStory = () => document.getElementById("story")?.scrollIntoView({ behavior: "smooth" });
  const replay = () => window.scrollTo({ top: 0, behavior: "smooth" });

  return (
    <main>
      <motion.div className="progress" style={{ scaleX }} />

      <section className="hero" id="top">
        <div className="noise" />
        <div className="hero-orb orb-one" />
        <div className="hero-orb orb-two" />
        {[0, 1, 2, 3, 4, 5].map((item) => (
          <Heart key={item} className={`floating-heart heart-${item + 1}`} />
        ))}
        <motion.div
          className="hero-content"
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="overline"><span /> A little archive of us <span /></p>
          <h1>Our Journey<br /><em>Together</em></h1>
          <p className="hero-subtitle">Every moment that became a memory <Heart className="inline-heart" /></p>
          <button className="primary-button" onClick={scrollToStory}>
            <span>Start Our Story</span><b>↓</b>
          </button>
        </motion.div>
        <div className="hero-signature">Z <Heart /> A</div>
        <div className="hero-date">Since<br /><strong>01.12.25</strong></div>
        <div className="scroll-note">SCROLL TO REMEMBER</div>
      </section>

      <section className="story" id="story">
        <div className="section-intro">
          <motion.p {...reveal} className="overline centered"><span /> Chapter by chapter <span /></motion.p>
          <motion.h2 {...reveal}>The moments that<br /><em>made us</em></motion.h2>
          <motion.p {...reveal} className="intro-note">Add your own photos to make every chapter truly yours.</motion.p>
        </div>

        <div className="timeline">
          <div className="timeline-line" />
          {memories.map((memory, index) => (
            <motion.article className={`memory memory-${index + 1}`} key={memory.id} {...reveal}>
              <div className="timeline-marker"><Heart /></div>
              <div className="memory-copy">
                <p className="eyebrow">{memory.eyebrow}</p>
                <h3>{memory.title}</h3>
                {memory.date && (
                  <div className="details">
                    <div><small>DATE</small><strong>{memory.date}</strong></div>
                    <div><small>PLACE</small><strong>{memory.location}</strong></div>
                  </div>
                )}
                {memory.note && <p className="memory-note">{memory.note}</p>}
                <blockquote>“{memory.quote}”</blockquote>
              </div>
              <motion.div
                className="photo-frame"
                whileHover={{ y: -8, rotate: index % 2 ? 1 : -1 }}
                transition={{ type: "spring", stiffness: 180, damping: 16 }}
              >
                <PhotoPlaceholder id={memory.id} label={memory.imageLabel} engagement={memory.id === "engagement"} />
                <div className="tape tape-one" /><div className="tape tape-two" />
              </motion.div>
            </motion.article>
          ))}
        </div>
      </section>

      <section className="person-section">
        <div className="person-flower flower-left">✿</div>
        <div className="person-flower flower-right">✿</div>
        <motion.div {...reveal} className="person-inner">
          <p className="eyebrow light">04 · My favorite person</p>
          <p className="person-kicker">The name that changed my world</p>
          <div className="name-reveal" aria-label="Zoha Ali">Zoha Ali</div>
          <Heart className="person-heart" />
          <p className="person-caption">In every version of my future, there is you.</p>
        </motion.div>
      </section>

      <section className="ending">
        <motion.div {...reveal} className="ending-card">
          <div className="ending-mark">Z <Heart /> A</div>
          <p className="overline centered"><span /> To be continued <span /></p>
          <h2>“No matter where life takes us,<br />this will always be <em>our story.</em>”</h2>
          <button className="primary-button replay-button" onClick={replay}>
            <span>Replay Our Journey</span><b>↻</b>
          </button>
          <p className="made-with">Made with love, for Zoha <Heart /></p>
          <p className="privacy-note">Your photos stay privately in this browser.</p>
        </motion.div>
      </section>
    </main>
  );
}
