"use client";

import Link from "next/link";
import { ChangeEvent, DragEvent, useState } from "react";
import {
  cloneSiteContent,
  defaultSiteContent,
  MediaImage,
  SiteContent,
  WorkItem,
  VideoItem,
} from "@/lib/site-content";
import { getCloudinaryBrowserConfig } from "@/lib/cloudinary-config";
import {
  clearStoredSiteContent,
  readStoredSiteContent,
  writeStoredSiteContent,
  saveContentToServer,
} from "@/lib/use-site-content";

function linesToArray(value: string) {
  return value
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);
}

function arrayToLines(items: string[]) {
  return items.join("\n");
}

function parseItems<T extends WorkItem | VideoItem>(
  value: string,
  fallback: T[]
): T[] {
  const blocks = value
    .split("\n\n")
    .map((block) => block.trim())
    .filter(Boolean);

  if (blocks.length === 0) {
    return fallback;
  }

  return blocks.map((block, index) => {
    const lines = block.split("\n").map((line) => line.trim()).filter(Boolean);
    const source = fallback[index] ?? fallback[0];

    return {
      title: lines[0] ?? source.title,
      platform: lines[1] ?? source.platform,
      year: lines[2] ?? source.year,
      bullets: lines.slice(3).length > 0 ? lines.slice(3) : source.bullets,
    } as T;
  });
}

function parseShowcase(value: string, fallback: SiteContent["showcase"]) {
  const blocks = value
    .split("\n\n")
    .map((block) => block.trim())
    .filter(Boolean);

  if (blocks.length === 0) {
    return fallback;
  }

  return blocks.map((block, index) => {
    const lines = block.split("\n").map((line) => line.trim()).filter(Boolean);
    const source = fallback[index] ?? fallback[0];

    return {
      kicker: lines[0] ?? source.kicker,
      title: lines[1] ?? source.title,
      highlight: lines[2] ?? source.highlight,
      bullets: lines.slice(3).length > 0 ? lines.slice(3) : source.bullets,
      tall: source.tall,
    };
  });
}

export default function AdminPage() {
  const [content, setContent] = useState<SiteContent>(() => readStoredSiteContent());
  const [saved, setSaved] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState("");
  const [draggingImageId, setDraggingImageId] = useState<string | null>(null);

  const updateContent = (updater: (current: SiteContent) => SiteContent) => {
    setContent((current) => updater(cloneSiteContent(current)));
    setSaved(false);
  };

const handleSave = async () => {
  await saveContentToServer(content);
  writeStoredSiteContent(content);
  setSaved(true);
  window.setTimeout(() => setSaved(false), 2200);
};

  const handleReset = () => {
    clearStoredSiteContent();
    setContent(cloneSiteContent(defaultSiteContent));
    setSaved(false);
  };

  const handleImageUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    if (files.length === 0) {
      return;
    }

    const { uploadUrl, uploadPreset } = getCloudinaryBrowserConfig();

    if (!uploadUrl || !uploadPreset) {
      setUploadMessage("Заполни Cloudinary cloud name и upload preset в .env.local");
      event.target.value = "";
      return;
    }

    setUploading(true);
    setUploadMessage("");

    try {
      const uploadedImages: MediaImage[] = [];

      for (const file of files) {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("upload_preset", uploadPreset);

        const response = await fetch(uploadUrl, {
          method: "POST",
          body: formData,
        });

        if (!response.ok) {
          throw new Error(`Cloudinary upload failed for ${file.name}`);
        }

        const result = (await response.json()) as {
          secure_url?: string;
          public_id?: string;
          original_filename?: string;
        };

        if (!result.secure_url) {
          throw new Error(`Cloudinary did not return secure_url for ${file.name}`);
        }

        uploadedImages.push({
          id: result.public_id ?? `${file.name}-${Date.now()}`,
          title: result.original_filename || file.name.replace(/\.[^.]+$/, ""),
          url: result.secure_url,
          publicId: result.public_id,
        });
      }

      updateContent((current) => {
        current.media.images = [...current.media.images, ...uploadedImages];
        return current;
      });

      setUploadMessage(`Загружено: ${uploadedImages.length}`);
      event.target.value = "";
    } catch (error) {
      setUploadMessage(error instanceof Error ? error.message : "Не удалось загрузить изображения");
    } finally {
      setUploading(false);
    }
  };

  const moveImage = (fromId: string, toId: string) => {
    if (fromId === toId) {
      return;
    }

    updateContent((current) => {
      const fromIndex = current.media.images.findIndex((item) => item.id === fromId);
      const toIndex = current.media.images.findIndex((item) => item.id === toId);

      if (fromIndex === -1 || toIndex === -1) {
        return current;
      }

      const [moved] = current.media.images.splice(fromIndex, 1);
      current.media.images.splice(toIndex, 0, moved);
      return current;
    });
  };

  const handleImageDragStart = (imageId: string) => {
    setDraggingImageId(imageId);
  };

  const handleImageDragOver = (event: DragEvent<HTMLElement>) => {
    event.preventDefault();
  };

  const handleImageDrop = (targetImageId: string) => {
    if (!draggingImageId) {
      return;
    }

    moveImage(draggingImageId, targetImageId);
    setDraggingImageId(null);
  };

  return (
    <main className="admin-page">
      <div className="admin-shell">
        <aside className="admin-sidebar">
          <p className="card-kicker">Admin</p>
          <h1>Панель управления</h1>
          <p className="admin-note">
            Сейчас это локальная админка: контент сохраняется в браузере и сразу отражается на
            главной странице.
          </p>

          <div className="admin-sidebar__actions">
            <button className="action-button action-button--primary" type="button" onClick={handleSave}>
              {saved ? "Сохранено" : "Сохранить"}
            </button>
            <button className="action-button" type="button" onClick={handleReset}>
              Сбросить
            </button>
            <Link className="action-button" href="/">
              Открыть сайт
            </Link>
          </div>
        </aside>

        <section className="admin-content">
          <div className="admin-card">
            <p className="card-kicker">Навигация</p>
            <div className="admin-grid">
              <label>
                <span>Бренд</span>
                <input
                  value={content.navigation.brand}
                  onChange={(event) =>
                    updateContent((current) => {
                      current.navigation.brand = event.target.value;
                      return current;
                    })
                  }
                />
              </label>
              <label>
                <span>Кнопка</span>
                <input
                  value={content.navigation.ctaLabel}
                  onChange={(event) =>
                    updateContent((current) => {
                      current.navigation.ctaLabel = event.target.value;
                      return current;
                    })
                  }
                />
              </label>
            </div>
          </div>

          <div className="admin-card">
            <p className="card-kicker">Hero</p>
            <div className="admin-grid">
              <label>
                <span>Имя</span>
                <input
                  value={content.profile.name}
                  onChange={(event) =>
                    updateContent((current) => {
                      current.profile.name = event.target.value;
                      return current;
                    })
                  }
                />
              </label>
              <label>
                <span>Подпись</span>
                <input
                  value={content.profile.subtitle}
                  onChange={(event) =>
                    updateContent((current) => {
                      current.profile.subtitle = event.target.value;
                      return current;
                    })
                  }
                />
              </label>
              <label>
                <span>Статус</span>
                <input
                  value={content.profile.status}
                  onChange={(event) =>
                    updateContent((current) => {
                      current.profile.status = event.target.value;
                      return current;
                    })
                  }
                />
              </label>
              <label>
                <span>Инициалы</span>
                <input
                  value={content.profile.initials}
                  onChange={(event) =>
                    updateContent((current) => {
                      current.profile.initials = event.target.value;
                      return current;
                    })
                  }
                />
              </label>
              <label className="admin-grid__wide">
                <span>Фото профиля (URL с Cloudinary)</span>
                <input
                  type="text"
                  placeholder="https://res.cloudinary.com/..."
                  value={content.profile.avatarUrl ?? ""}
                  onChange={(event) =>
                    updateContent((current) => {
                      current.profile.avatarUrl = event.target.value;
                      return current;
                    })
                  }
                />
              </label>
              <div className="admin-grid__wide admin-upload">
                <span className="admin-card span">Или загрузить фото профиля</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={async (event) => {
                    const file = event.target.files?.[0];
                    if (!file) return;
                    const { uploadUrl, uploadPreset } = getCloudinaryBrowserConfig();
                    if (!uploadUrl || !uploadPreset) return;
                    const formData = new FormData();
                    formData.append("file", file);
                    formData.append("upload_preset", uploadPreset);
                    const response = await fetch(uploadUrl, { method: "POST", body: formData });
                    const result = await response.json();
                    if (result.secure_url) {
                      updateContent((current) => {
                        current.profile.avatarUrl = result.secure_url;
                        return current;
                      });
                    }
                    event.target.value = "";
                  }}
                />
              </div>
              <label className="admin-grid__wide">
                <span>Заголовок Hero</span>
                <textarea
                  rows={3}
                  value={content.hero.heading}
                  onChange={(event) =>
                    updateContent((current) => {
                      current.hero.heading = event.target.value;
                      return current;
                    })
                  }
                />
              </label>
              <label className="admin-grid__wide">
                <span>Специализации для печати, по одной на строку</span>
                <textarea
                  style={{ minHeight: "190px" }}
                  value={arrayToLines(content.hero.specializations)}
                  onChange={(event) =>
                    updateContent((current) => {
                      current.hero.specializations = linesToArray(event.target.value);
                      return current;
                    })
                  }
                />
              </label>
              <label className="admin-grid__wide">
                <span>Буллиты Hero, по одной на строку</span>
                <textarea
                  rows={5}
                  value={arrayToLines(content.hero.bullets)}
                  onChange={(event) =>
                    updateContent((current) => {
                      current.hero.bullets = linesToArray(event.target.value);
                      return current;
                    })
                  }
                />
              </label>
            </div>
          </div>

          <div className="admin-card">
            <p className="card-kicker">Статистика</p>
            <div className="admin-grid admin-grid--three">
              {content.stats.map((stat, index) => (
                <div key={`${stat.label}-${index}`} className="admin-subcard">
                  <label>
                    <span>Число</span>
                    <input
                      type="number"
                      value={stat.value}
                      onChange={(event) =>
                        updateContent((current) => {
                          current.stats[index].value = Number(event.target.value);
                          return current;
                        })
                      }
                    />
                  </label>
                  <label>
                    <span>Суффикс</span>
                    <input
                      value={stat.suffix}
                      onChange={(event) =>
                        updateContent((current) => {
                          current.stats[index].suffix = event.target.value;
                          return current;
                        })
                      }
                    />
                  </label>
                  <label>
                    <span>Подпись</span>
                    <input
                      value={stat.label}
                      onChange={(event) =>
                        updateContent((current) => {
                          current.stats[index].label = event.target.value;
                          return current;
                        })
                      }
                    />
                  </label>
                </div>
              ))}
            </div>
          </div>

          <div className="admin-card">
            <p className="card-kicker">Карточки About</p>
            <label>
              <span>
                Формат блока: `kicker`, `title`, `highlight`, затем буллиты. Между карточками пустая
                строка.
              </span>
              <textarea
                rows={18}
                value={content.showcase
                  .map((card) => [card.kicker, card.title, card.highlight, ...card.bullets].join("\n"))
                  .join("\n\n")}
                onChange={(event) =>
                  updateContent((current) => {
                    current.showcase = parseShowcase(event.target.value, current.showcase);
                    return current;
                  })
                }
              />
            </label>
          </div>

          <div className="admin-card">
            <p className="card-kicker">Инфографика</p>
            <div className="admin-grid">
              <label>
                <span>Заголовок секции</span>
                <input
                  value={content.infographicSection.heading}
                  onChange={(event) =>
                    updateContent((current) => {
                      current.infographicSection.heading = event.target.value;
                      return current;
                    })
                  }
                />
              </label>
              <label>
                <span>Текст кнопки</span>
                <input
                  value={content.infographicSection.openLabel}
                  onChange={(event) =>
                    updateContent((current) => {
                      current.infographicSection.openLabel = event.target.value;
                      return current;
                    })
                  }
                />
              </label>
              <label className="admin-grid__wide">
                <span>
                  Работы: `title`, `platform`, `year`, затем буллиты. Между работами пустая строка.
                </span>
                <textarea
                  rows={20}
                  value={content.infographicSection.items
                    .map((item) => [item.title, item.platform, item.year, ...item.bullets].join("\n"))
                    .join("\n\n")}
                  onChange={(event) =>
                    updateContent((current) => {
                      current.infographicSection.items = parseItems(event.target.value, current.infographicSection.items);
                      return current;
                    })
                  }
                />
              </label>
            </div>
          </div>

          <div className="admin-card">
            <p className="card-kicker">Фото проекта</p>
            <div className="admin-media">
              <label className="admin-upload">
                <span>Добавить фото в проект</span>
                <input type="file" accept="image/*" multiple onChange={handleImageUpload} />
              </label>

              <div className="admin-upload__status">
                {uploading ? "Загрузка..." : uploadMessage || "Фото будут использованы на лендинге в инфографике"}
              </div>

              <div className="admin-media-grid">
                {content.media.images.length === 0 ? (
                  <p className="admin-media__empty">Пока фото не добавлены</p>
                ) : (
                  content.media.images.map((image, index) => (
                    <article
                      key={image.id}
                      className={`admin-media-card${draggingImageId === image.id ? " is-dragging" : ""}`}
                      draggable
                      onDragStart={() => handleImageDragStart(image.id)}
                      onDragOver={handleImageDragOver}
                      onDrop={() => handleImageDrop(image.id)}
                      onDragEnd={() => setDraggingImageId(null)}
                    >
                      <div
                        className="admin-media-card__image"
                        style={{ backgroundImage: `url(${image.url})` }}
                        aria-hidden="true"
                      />
                      <div className="admin-media-card__body">
                        <label className="admin-media-card__field">
                          <span>Название фото</span>
                          <input
                            value={image.title}
                            onChange={(event) =>
                              updateContent((current) => {
                                current.media.images[index].title = event.target.value;
                                return current;
                              })
                            }
                          />
                        </label>
                        <span>Позиция {index + 1}</span>
                      </div>
                      <div className="admin-media-card__actions">
                        <span className="admin-media-card__drag">Перетащи для сортировки</span>
                        <button
                          className="action-button"
                          type="button"
                          onClick={() =>
                            updateContent((current) => {
                              current.media.images = current.media.images.filter((item) => item.id !== image.id);
                              return current;
                            })
                          }
                        >
                          Удалить
                        </button>
                      </div>
                    </article>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="admin-card">
            <p className="card-kicker">AI и видео</p>
            <div className="admin-grid">
              <label className="admin-grid__wide">
                <span>AI-заголовок</span>
                <input
                  value={content.aiSection.heading}
                  onChange={(event) =>
                    updateContent((current) => {
                      current.aiSection.heading = event.target.value;
                      return current;
                    })
                  }
                />
              </label>
              <label className="admin-grid__wide">
                <span>AI-инструменты, по одной строке</span>
                <textarea
                  rows={5}
                  value={arrayToLines(content.aiSection.tools)}
                  onChange={(event) =>
                    updateContent((current) => {
                      current.aiSection.tools = linesToArray(event.target.value);
                      return current;
                    })
                  }
                />
              </label>
              <label className="admin-grid__wide">
                <span>AI-карточки: заголовок, затем описание. Между карточками пустая строка.</span>
                <textarea
                  rows={14}
                  value={content.aiSection.items.map((item) => `${item.title}\n${item.description}`).join("\n\n")}
                  onChange={(event) =>
                    updateContent((current) => {
                      current.aiSection.items = event.target.value
                        .split("\n\n")
                        .map((block) => block.trim())
                        .filter(Boolean)
                        .map((block, index) => {
                          const lines = block.split("\n");
                          const fallback = current.aiSection.items[index] ?? current.aiSection.items[0];
                          return {
                            title: lines[0] ?? fallback.title,
                            description: lines.slice(1).join(" ").trim() || fallback.description,
                          };
                        });
                      return current;
                    })
                  }
                />
              </label>
              <label className="admin-grid__wide">
                <span>Видео: `title`, `platform`, `year`, затем буллиты. Между роликами пустая строка.</span>
                <textarea
                  rows={16}
                  value={content.videoSection.items
                    .map((item) => [item.title, item.platform, item.year, ...item.bullets].join("\n"))
                    .join("\n\n")}
                  onChange={(event) =>
                    updateContent((current) => {
                      current.videoSection.items = parseItems(event.target.value, current.videoSection.items);
                      return current;
                    })
                  }
                />
              </label>
            </div>
          </div>

          <div className="admin-card">
            <p className="card-kicker">Контакты</p>
            <div className="admin-grid">
              <label>
                <span>Email</span>
                <input
                  value={content.contact.email}
                  onChange={(event) =>
                    updateContent((current) => {
                      current.contact.email = event.target.value;
                      return current;
                    })
                  }
                />
              </label>
              <label>
                <span>Telegram</span>
                <input
                  value={content.contact.telegram}
                  onChange={(event) =>
                    updateContent((current) => {
                      current.contact.telegram = event.target.value;
                      return current;
                    })
                  }
                />
              </label>
              <label className="admin-grid__wide">
                <span>Заголовок контактов</span>
                <textarea
                  rows={3}
                  value={content.contact.heading}
                  onChange={(event) =>
                    updateContent((current) => {
                      current.contact.heading = event.target.value;
                      return current;
                    })
                  }
                />
              </label>
              <label className="admin-grid__wide">
                <span>Буллиты контактов, по одной строке</span>
                <textarea
                  rows={5}
                  value={arrayToLines(content.contact.bullets)}
                  onChange={(event) =>
                    updateContent((current) => {
                      current.contact.bullets = linesToArray(event.target.value);
                      return current;
                    })
                  }
                />
              </label>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
