"use client";

import Image from "next/image";
import { FormEvent, useEffect, useState } from "react";
import { useSiteContent } from "@/lib/use-site-content";

function formatCounter(value: number, suffix: string) {
  return `${value}${suffix}`;
}

export default function Home() {
  const { content, isLoaded } = useSiteContent();
  const [typedText, setTypedText] = useState("");
  const [specializationIndex, setSpecializationIndex] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSection, setActiveSection] = useState("about");
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [videoIndex, setVideoIndex] = useState(0);
  const [videoOpen, setVideoOpen] = useState(false);
  const [counterValues, setCounterValues] = useState(content.stats.map(() => 0));
  const [formSent, setFormSent] = useState(false);
  const [galleryPaused, setGalleryPaused] = useState(false);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  useEffect(() => {
    const words = content.hero.specializations.length > 0 ? content.hero.specializations : [""];
    const currentWord = words[specializationIndex % words.length];
    let timeoutId: number | undefined;

    if (typedText.length < currentWord.length) {
      timeoutId = window.setTimeout(() => {
        setTypedText(currentWord.slice(0, typedText.length + 1));
      }, 60);
    } else {
      timeoutId = window.setTimeout(() => {
        setTypedText("");
        setSpecializationIndex((previous) => (previous + 1) % words.length);
      }, 1500);
    }

    return () => window.clearTimeout(timeoutId);
  }, [typedText, specializationIndex, content.hero.specializations]);

  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(maxScroll > 0 ? (scrollTop / maxScroll) * 100 : 0);

      const currentSection = content.navigation.items.findLast((section) => {
        const element = document.getElementById(section.id);
        if (!element) {
          return false;
        }

        return element.getBoundingClientRect().top <= window.innerHeight * 0.35;
      });

      setActiveSection(currentSection?.id ?? "about");
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [content.navigation.items]);

  useEffect(() => {
    const duration = 1400;
    const restartDelay = 10000;
    let animationFrameId = 0;
    let restartTimeoutId: number | undefined;

    const animateCounters = () => {
      const start = performance.now();
      setCounterValues(content.stats.map(() => 0));

      const animate = (timestamp: number) => {
        const progress = Math.min((timestamp - start) / duration, 1);
        setCounterValues(
          content.stats.map((item) =>
            item.value >= 1000 ? Math.floor(item.value * progress) : Math.round(item.value * progress)
          )
        );

        if (progress < 1) {
          animationFrameId = window.requestAnimationFrame(animate);
          return;
        }

        restartTimeoutId = window.setTimeout(animateCounters, restartDelay);
      };

      animationFrameId = window.requestAnimationFrame(animate);
    };

    animateCounters();

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      if (restartTimeoutId !== undefined) {
        window.clearTimeout(restartTimeoutId);
      }
    };
  }, [content.stats]);

  useEffect(() => {
    if (!galleryOpen && !videoOpen) {
      return undefined;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setGalleryOpen(false);
        setVideoOpen(false);
      }

      if (galleryOpen && event.key === "ArrowRight") {
        setGalleryIndex((previous) => (previous + 1) % content.infographicSection.items.length);
      }

      if (galleryOpen && event.key === "ArrowLeft") {
        setGalleryIndex(
          (previous) =>
            (previous - 1 + content.infographicSection.items.length) % content.infographicSection.items.length
        );
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [galleryOpen, videoOpen, content.infographicSection.items.length]);

  useEffect(() => {
    if (!galleryOpen || galleryPaused || content.infographicSection.items.length <= 1) {
      return undefined;
    }

    const intervalId = window.setInterval(() => {
      setGalleryIndex((previous) => (previous + 1) % content.infographicSection.items.length);
    }, 5000);

    return () => window.clearInterval(intervalId);
  }, [galleryOpen, galleryPaused, content.infographicSection.items.length]);

  const safeGalleryIndex =
    content.infographicSection.items.length > 0 ? galleryIndex % content.infographicSection.items.length : 0;
  const safeVideoIndex = content.videoSection.items.length > 0 ? videoIndex % content.videoSection.items.length : 0;
  const currentWork = content.infographicSection.items[safeGalleryIndex];
  const currentVideo = content.videoSection.items[safeVideoIndex];
  const currentImage = content.media.images[safeGalleryIndex];
  const previousGalleryIndex =
    content.infographicSection.items.length > 0
      ? (safeGalleryIndex - 1 + content.infographicSection.items.length) % content.infographicSection.items.length
      : 0;
  const nextGalleryIndex =
    content.infographicSection.items.length > 0
      ? (safeGalleryIndex + 1) % content.infographicSection.items.length
      : 0;
  const previousImage = content.media.images[previousGalleryIndex];
  const nextImage = content.media.images[nextGalleryIndex];
  const previewCards = content.infographicSection.items.slice(0, 4);
  const remainingWorks = Math.max(content.infographicSection.items.length - 3, 0);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormSent(true);
    window.setTimeout(() => setFormSent(false), 2200);
  };

  const handleGalleryTouchEnd = (clientX: number) => {
    if (touchStartX === null) {
      return;
    }

    const deltaX = clientX - touchStartX;
    if (Math.abs(deltaX) > 40) {
      if (deltaX < 0) {
        setGalleryIndex((previous) => (previous + 1) % content.infographicSection.items.length);
      } else {
        setGalleryIndex(
          (previous) =>
            (previous - 1 + content.infographicSection.items.length) % content.infographicSection.items.length
        );
      }
    }

    setTouchStartX(null);
  };

  if (!isLoaded) {
    return null;
  }

  return (
    <>
      <div className="scroll-progress" aria-hidden="true">
        <span style={{ width: `${scrollProgress}%` }} />
      </div>

      <main className="board-page">
        <div className="background-grain" aria-hidden="true" />

        <header className="topbar">
          <a className="brand" href="#top">
            {content.navigation.brand}
          </a>

          <nav className="topbar-nav">
            {content.navigation.items.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className={activeSection === section.id ? "is-active" : ""}
              >
                {section.label}
              </a>
            ))}
          </nav>

          <a className="topbar-button" href="#contact">
            {content.navigation.ctaLabel}
          </a>
        </header>

        <section className="hero-board" id="top">
          <div className="hero-shell reveal-card">
            <div className="hero-portrait">
              <div className="hero-portrait__media">
                {content.profile.avatarUrl ? (
                  <img
                    src={content.profile.avatarUrl}
                    alt={content.profile.name}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "contain",
                      objectPosition: "center bottom",
                      display: "block",
                    }}
                  />
                ) : (
                  <div className="avatar-inner">{content.profile.initials}</div>
                )}
              </div>
            </div>

            <div className="hero-main-card">
              <div className="hero-main-card__top">
                <span className="eyebrow">{content.hero.eyebrow}</span>
                <span className="platform-inline">{content.hero.platformsText}</span>
              </div>

              <h1 className="hero-main-name">Станислав Мунтяну</h1>

              <div className="hero-content-panel">
                <div className="type-line">
                  <span>{typedText}</span>
                  <i />
                </div>

                <h2>{content.hero.heading}</h2>

                <ul className="green-list">
                  {content.hero.bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>

                <div className="hero-actions">
                  <a className="action-button action-button--primary" href="#infographics">
                    {content.hero.primaryCta}
                  </a>
                  <a className="action-button" href="#contact">
                    {content.hero.secondaryCta}
                  </a>
                </div>
              </div>

              <div className="stat-row">
                {content.stats.map((item, index) => (
                  <article key={item.label} className="stat-chip">
                    <strong>{formatCounter(counterValues[index] ?? 0, item.suffix)}</strong>
                    <span>{item.label}</span>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="mosaic-grid" id="about">
          {content.showcase.map((card) => (
            <article
              key={`${card.kicker}-${card.title}`}
              className={`mosaic-card reveal-card${card.tall ? " mosaic-card--tall" : ""}`}
            >
              <p className="card-kicker">{card.kicker}</p>
              <h3>{card.title}</h3>
              <ul className="green-list">
                {card.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
              <div className="price-block">{card.highlight}</div>
            </article>
          ))}
        </section>

        <section className="wide-card reveal-card" id="infographics">
          <div className="wide-card__heading">
            <div>
              <p className="card-kicker">{content.infographicSection.kicker}</p>
              <h3>{content.infographicSection.heading}</h3>
            </div>
            <button className="text-button" type="button" onClick={() => setGalleryOpen(true)}>
              {content.infographicSection.openLabel}
            </button>
          </div>

          <div className="works-grid">
            {previewCards.map((item, index) => {
              const isCounterCard = index === 3 && content.infographicSection.items.length > 4;
              const previewImage = content.media.images[index];

              return (
              <button
                key={`${item.title}-${item.platform}-${index}`}
                type="button"
                className={`work-card${isCounterCard ? " work-card--counter" : ""}`}
                aria-label={`${item.title} · ${item.platform} · ${item.year}`}
                onClick={() => {
                  setGalleryIndex(index);
                  setGalleryOpen(true);
                }}
              >
                {previewImage ? (
                  <div className="work-card__image-frame">
                    <Image
                      className="work-card__image"
                      src={previewImage.url}
                      alt=""
                      fill
                      sizes="(max-width: 760px) 50vw, (max-width: 1100px) 25vw, 20vw"
                    />
                    {isCounterCard ? <span className="work-card__count">+{remainingWorks}</span> : null}
                  </div>
                ) : (
                  <div className="work-card__empty">Добавь фото в админке</div>
                )}
              </button>
              );
            })}
          </div>

          <div className="section-actions">
            <button className="action-button action-button--primary" type="button" onClick={() => setGalleryOpen(true)}>
              Открыть все работы
            </button>
          </div>
        </section>

        <section className="wide-card reveal-card" id="ai-works">
          <div className="wide-card__heading">
            <div>
              <p className="card-kicker">{content.aiSection.kicker}</p>
              <h3>{content.aiSection.heading}</h3>
            </div>
            <span className="green-pill">{content.aiSection.badge}</span>
          </div>

          <div className="neuro-grid">
            {content.aiSection.items.map((item) => (
              <article key={item.title} className="neuro-card">
                <h4>{item.title}</h4>
                <p>{item.description}</p>
              </article>
            ))}
          </div>

          <div className="tool-row">
            {content.aiSection.tools.map((tool) => (
              <span key={tool}>{tool}</span>
            ))}
          </div>
        </section>

        <section className="wide-card reveal-card">
          <div className="wide-card__heading">
            <div>
              <p className="card-kicker">{content.videoSection.kicker}</p>
              <h3>{content.videoSection.heading}</h3>
            </div>
            <button className="text-button" type="button" onClick={() => setVideoOpen(true)}>
              {content.videoSection.openLabel}
            </button>
          </div>

          <div className="video-board">
            {content.videoSection.items.map((video, index) => (
              <button
                key={`${video.title}-${index}`}
                type="button"
                className="video-tile"
                onClick={() => {
                  setVideoIndex(index);
                  setVideoOpen(true);
                }}
              >
                <span>▶</span>
                <strong>{video.title}</strong>
                <p>
                  {video.platform} · {video.year}
                </p>
              </button>
            ))}
          </div>
        </section>

        <section className="wide-card reveal-card contact-card-shell" id="contact">
          <div className="wide-card__heading">
            <div>
              <p className="card-kicker">{content.contact.kicker}</p>
              <h3>{content.contact.heading}</h3>
            </div>
          </div>

          <div className="contact-layout">
            <form className="contact-form" onSubmit={handleSubmit}>
              <label>
                <span>Имя</span>
                <input type="text" placeholder="Как к вам обращаться" />
              </label>
              <label>
                <span>Email</span>
                <input type="email" placeholder="name@email.com" />
              </label>
              <label>
                <span>Платформа</span>
                <select defaultValue="Ozon">
                  <option>Ozon</option>
                  <option>Wildberries</option>
                  <option>Яндекс Маркет</option>
                  <option>Другое</option>
                </select>
              </label>
              <label>
                <span>Сообщение</span>
                <textarea rows={5} placeholder="Коротко опиши задачу, продукт и сроки" />
              </label>
              <button className="action-button action-button--primary" type="submit">
                {formSent ? "Отправлено" : content.contact.submitLabel}
              </button>
            </form>

            <div className="contact-panel">
              <div>
                <p className="card-kicker">Email</p>
                <a href={`mailto:${content.contact.email}`}>{content.contact.email}</a>
              </div>
              <div>
                <p className="card-kicker">Telegram</p>
                <a
                  href={`https://t.me/${content.contact.telegram.replace("@", "")}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  {content.contact.telegram}
                </a>
              </div>
              <ul className="green-list">
                {content.contact.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </main>

      {galleryOpen && currentWork ? (
        <div className="overlay" role="dialog" aria-modal="true" aria-label="Галерея работ">
          <button className="overlay-close" type="button" onClick={() => setGalleryOpen(false)}>
            ×
          </button>

          <div
            className="overlay-card overlay-card--carousel"
            onMouseEnter={() => setGalleryPaused(true)}
            onMouseLeave={() => setGalleryPaused(false)}
            onTouchStart={(event) => setTouchStartX(event.touches[0].clientX)}
            onTouchEnd={(event) => handleGalleryTouchEnd(event.changedTouches[0].clientX)}
          >
            <div className="overlay-card__topline">
              <span>
                {safeGalleryIndex + 1} / {content.infographicSection.items.length}
              </span>
            </div>

            <div className="carousel-stage">
              <div className="carousel-side">
                {previousImage ? (
                  <div className="carousel-side__frame">
                    <Image
                      className="carousel-side__image"
                      src={previousImage.url}
                      alt=""
                      fill
                      sizes="20vw"
                    />
                  </div>
                ) : null}
              </div>

              <div className="carousel-main">
                {currentImage ? (
                  <div className="overlay-card__image-frame">
                    <Image
                      className="overlay-card__image"
                      src={currentImage.url}
                      alt=""
                      fill
                      sizes="(max-width: 760px) 100vw, 60vw"
                    />
                  </div>
                ) : null}
              </div>

              <div className="carousel-side">
                {nextImage ? (
                  <div className="carousel-side__frame">
                    <Image
                      className="carousel-side__image"
                      src={nextImage.url}
                      alt=""
                      fill
                      sizes="20vw"
                    />
                  </div>
                ) : null}
              </div>
            </div>

            <div className="overlay-actions overlay-actions--center">
              <button
                type="button"
                className="text-button"
                aria-label="Предыдущее фото"
                onClick={() =>
                  setGalleryIndex(
                    (previous) =>
                      (previous - 1 + content.infographicSection.items.length) %
                      content.infographicSection.items.length
                  )
                }
              >
                ←
              </button>
              <button
                type="button"
                className="text-button"
                aria-label="Следующее фото"
                onClick={() =>
                  setGalleryIndex((previous) => (previous + 1) % content.infographicSection.items.length)
                }
              >
                →
              </button>
            </div>

            <div className="gallery-dots" aria-hidden="true">
              {content.infographicSection.items.map((item, index) => (
                <button
                  key={`${item.title}-${index}`}
                  type="button"
                  className={index === safeGalleryIndex ? "is-active" : ""}
                  onClick={() => setGalleryIndex(index)}
                />
              ))}
            </div>

            <div className="carousel-caption">
              <span>[{currentWork.platform}]</span>
              <strong>{currentWork.title}</strong>
              <em>/ {currentWork.year}</em>
            </div>
          </div>
        </div>
      ) : null}

      {videoOpen && currentVideo ? (
        <div className="overlay" role="dialog" aria-modal="true" aria-label="Видео портфолио">
          <button className="overlay-close" type="button" onClick={() => setVideoOpen(false)}>
            ×
          </button>

          <div className="overlay-card">
            <p className="card-kicker">
              {currentVideo.platform} · {currentVideo.year}
            </p>
            <h3>{currentVideo.title}</h3>
            <div className="video-placeholder">▶</div>
            <ul className="green-list">
              {currentVideo.bullets.map((bullet) => (
                <li key={bullet}>{bullet}</li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}
    </>
  );
}
