"use client";

import { useEffect, useState } from "react";
import {
  cloneSiteContent,
  defaultSiteContent,
  SITE_CONTENT_STORAGE_KEY,
  SiteContent,
} from "@/lib/site-content";

function normalizeContent(raw: unknown): SiteContent {
  const fallback = cloneSiteContent(defaultSiteContent);
  if (!raw || typeof raw !== "object") return fallback;
  try {
    return {
      ...fallback,
      ...(raw as Partial<SiteContent>),
      navigation: { ...fallback.navigation, ...(raw as Partial<SiteContent>).navigation, items: Array.isArray((raw as Partial<SiteContent>).navigation?.items) ? (raw as Partial<SiteContent>).navigation!.items! : fallback.navigation.items },
      profile: { ...fallback.profile, ...(raw as Partial<SiteContent>).profile, avatarUrl: (raw as Partial<SiteContent>).profile?.avatarUrl ?? fallback.profile.avatarUrl },
      hero: { ...fallback.hero, ...(raw as Partial<SiteContent>).hero, specializations: Array.isArray((raw as Partial<SiteContent>).hero?.specializations) ? (raw as Partial<SiteContent>).hero!.specializations! : fallback.hero.specializations, bullets: Array.isArray((raw as Partial<SiteContent>).hero?.bullets) ? (raw as Partial<SiteContent>).hero!.bullets! : fallback.hero.bullets },
      stats: Array.isArray((raw as Partial<SiteContent>).stats) ? (raw as Partial<SiteContent>).stats! : fallback.stats,
      showcase: Array.isArray((raw as Partial<SiteContent>).showcase) ? (raw as Partial<SiteContent>).showcase! : fallback.showcase,
      infographicSection: { ...fallback.infographicSection, ...(raw as Partial<SiteContent>).infographicSection, items: Array.isArray((raw as Partial<SiteContent>).infographicSection?.items) ? (raw as Partial<SiteContent>).infographicSection!.items! : fallback.infographicSection.items },
      aiSection: { ...fallback.aiSection, ...(raw as Partial<SiteContent>).aiSection, items: Array.isArray((raw as Partial<SiteContent>).aiSection?.items) ? (raw as Partial<SiteContent>).aiSection!.items! : fallback.aiSection.items, tools: Array.isArray((raw as Partial<SiteContent>).aiSection?.tools) ? (raw as Partial<SiteContent>).aiSection!.tools! : fallback.aiSection.tools },
      videoSection: { ...fallback.videoSection, ...(raw as Partial<SiteContent>).videoSection, items: Array.isArray((raw as Partial<SiteContent>).videoSection?.items) ? (raw as Partial<SiteContent>).videoSection!.items! : fallback.videoSection.items },
      contact: { ...fallback.contact, ...(raw as Partial<SiteContent>).contact, bullets: Array.isArray((raw as Partial<SiteContent>).contact?.bullets) ? (raw as Partial<SiteContent>).contact!.bullets! : fallback.contact.bullets },
      media: { ...fallback.media, ...(raw as Partial<SiteContent>).media, images: Array.isArray((raw as Partial<SiteContent>).media?.images) ? (raw as Partial<SiteContent>).media!.images! : fallback.media.images },
    };
  } catch {
    return fallback;
  }
}

export function readStoredSiteContent(): SiteContent {
  if (typeof window === "undefined") return cloneSiteContent(defaultSiteContent);
  try {
    const raw = window.localStorage.getItem(SITE_CONTENT_STORAGE_KEY);
    if (!raw) return cloneSiteContent(defaultSiteContent);
    return normalizeContent(JSON.parse(raw));
  } catch {
    return cloneSiteContent(defaultSiteContent);
  }
}

export function writeStoredSiteContent(content: SiteContent) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(SITE_CONTENT_STORAGE_KEY, JSON.stringify(content));
  window.dispatchEvent(new CustomEvent("site-content-updated"));
}

export function clearStoredSiteContent() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(SITE_CONTENT_STORAGE_KEY);
  window.dispatchEvent(new CustomEvent("site-content-updated"));
}

export function useSiteContent() {
  const [content, setContent] = useState<SiteContent>(() => cloneSiteContent(defaultSiteContent));
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    loadContentFromServer().then((serverContent) => {
      setContent(serverContent);
      writeStoredSiteContent(serverContent);
      setIsLoaded(true);
    });

    const syncContent = () => setContent(readStoredSiteContent());
    window.addEventListener("storage", syncContent);
    window.addEventListener("site-content-updated", syncContent as EventListener);
    return () => {
      window.removeEventListener("storage", syncContent);
      window.removeEventListener("site-content-updated", syncContent as EventListener);
    };
  }, []);

  return { content, setContent, isLoaded };
}

export async function loadContentFromServer(): Promise<SiteContent> {
  try {
    const response = await fetch("/api/content");
    if (!response.ok) throw new Error("Server error");
    const raw = await response.json();
    if (!raw || Object.keys(raw).length === 0) return cloneSiteContent(defaultSiteContent);
    return normalizeContent(raw);
  } catch {
    return readStoredSiteContent();
  }
}

export async function saveContentToServer(content: SiteContent): Promise<void> {
  await fetch("/api/content", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(content),
  });
  writeStoredSiteContent(content);
}
