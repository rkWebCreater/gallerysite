/** 03 ギャラリー本体：用途別フィルタ、作品グリッド、ライトボックス、DEV限定編集UIを統合する */
import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import {
  formatTitleFromFilename,
  getGalleryItems,
  type GalleryAssetMeta,
  type GalleryGroup,
  type GalleryItem,
} from '../../data/galleryData';
import primitives from '../../styles/primitives.module.css';
import { cx } from '../../utils/classNames';
import type { DevEditorTab } from './DevGalleryEditorDialog';
import { GalleryCardThumb } from './GalleryCardThumb';
import styles from './MediaGallery.module.css';
import { MediaLightboxDialog } from './MediaLightboxDialog';

// 本番ビルド時は import.meta.env.DEV が false に置換され、管理UIのチャンクごと除去される
const DevGalleryEditorDialog = import.meta.env.DEV
  ? React.lazy(() => import('./DevGalleryEditorDialog'))
  : null;

export type GalleryFilter = 'all' | GalleryGroup;

export interface MediaGalleryProps {
  /** 作品配列を外部から指定可能（省略時はgalleryData.tsとassets/gallery/から自動読み込み） */
  items?: GalleryItem[];
  /** モーダル開閉状態を親（カードデッキのキー操作制御など）へ通知 */
  onLightboxOpenChange?: (isOpen: boolean) => void;
}

export const MediaGallery: React.FC<MediaGalleryProps> = ({
  items,
  onLightboxOpenChange,
}) => {
  const baseItems = useMemo(() => items ?? getGalleryItems(), [items]);
  const [devMetaOverrides, setDevMetaOverrides] = useState<Record<string, GalleryAssetMeta>>({});
  const [filter, setFilter] = useState<GalleryFilter>('all');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [devEditorState, setDevEditorState] = useState<{
    open: boolean;
    tab: DevEditorTab;
    filename: string | null;
  }>({ open: false, tab: 'edit', filename: null });

  const allItems = useMemo(() => {
    if (!import.meta.env.DEV || Object.keys(devMetaOverrides).length === 0) {
      return baseItems;
    }
    return baseItems.map((item) => {
      if (!item.assetFilename || !(item.assetFilename in devMetaOverrides)) {
        return item;
      }
      const override = devMetaOverrides[item.assetFilename];
      return {
        ...item,
        title: override.title?.trim() || formatTitleFromFilename(item.assetFilename),
        category:
          override.category?.trim() || (item.type === 'video' ? 'Web Ad / Video' : 'Design / Visual'),
        year: override.year?.trim() || undefined,
        description: override.description?.trim() || undefined,
        tools: override.tools && override.tools.length > 0 ? override.tools : undefined,
      };
    });
  }, [baseItems, devMetaOverrides]);

  const adVideoCount = useMemo(
    () => allItems.filter((i) => i.group === 'ad-video').length,
    [allItems]
  );
  const webAppCount = useMemo(
    () => allItems.filter((i) => i.group === 'web-app').length,
    [allItems]
  );
  const visualCount = useMemo(
    () => allItems.filter((i) => i.group === 'visual').length,
    [allItems]
  );

  const filterOptions: Array<{ value: GalleryFilter; label: string; count: number }> = [
    { value: 'all', label: 'すべて', count: allItems.length },
    { value: 'ad-video', label: 'Web広告・PR動画', count: adVideoCount },
    { value: 'web-app', label: 'Webアプリ・デモ', count: webAppCount },
    ...(visualCount > 0
      ? [{ value: 'visual' as const, label: 'Webデザイン・バナー', count: visualCount }]
      : []),
  ];

  const filteredItems = useMemo(() => {
    if (filter === 'all') return allItems;
    return allItems.filter((item) => item.group === filter);
  }, [allItems, filter]);

  const hasOnlyTemplates = useMemo(
    () => allItems.length > 0 && allItems.every((i) => i.isTemplateSlot),
    [allItems]
  );

  // 絞り込みやitems変更によりインデックスが範囲外になった場合は安全に閉じる
  useEffect(() => {
    if (lightboxIndex !== null && !filteredItems[lightboxIndex]) {
      setLightboxIndex(null);
    }
  }, [filteredItems, lightboxIndex]);

  const isLightboxOpen = lightboxIndex !== null && Boolean(filteredItems[lightboxIndex]);
  const isAnyModalOpen = isLightboxOpen || devEditorState.open;

  // 親コールバックの参照変化で useEffect が再実行・誤リセットされないよう ref 経由で保持する
  const onLightboxOpenChangeRef = useRef(onLightboxOpenChange);
  onLightboxOpenChangeRef.current = onLightboxOpenChange;

  useEffect(() => {
    onLightboxOpenChangeRef.current?.(isAnyModalOpen);
  }, [isAnyModalOpen]);

  useEffect(() => {
    return () => {
      onLightboxOpenChangeRef.current?.(false);
    };
  }, []);

  const handleFilterChange = (nextFilter: GalleryFilter) => {
    setFilter(nextFilter);
    setLightboxIndex(null);
  };

  const openDevEditor = (tab: DevEditorTab, filename: string | null = null) => {
    setLightboxIndex(null);
    setDevEditorState({ open: true, tab, filename });
  };

  return (
    <div className={styles.mediaGallery}>
      <div className={styles.toolbar}>
        <div className={styles.filters} role="group" aria-label="作品カテゴリフィルター">
          {filterOptions.map((opt) => (
            <button
              key={opt.value}
              type="button"
              className={cx(styles.filterBtn, filter === opt.value && styles.filterBtnActive)}
              aria-pressed={filter === opt.value}
              onClick={() => handleFilterChange(opt.value)}
            >
              <span>{opt.label}</span>
              <span className={styles.filterCount}>{opt.count}</span>
            </button>
          ))}
        </div>

        <div className={styles.toolbarEnd}>
          {hasOnlyTemplates && (
            <p className={styles.setupHint}>
              <code className={primitives.inlineCode}>src/assets/gallery/</code>{' '}
              に画像・動画を入れるだけで自動反映されます
            </p>
          )}

          {import.meta.env.DEV && !items && (
            <button
              type="button"
              className={styles.devEditBtn}
              onClick={() => openDevEditor(hasOnlyTemplates ? 'upload' : 'edit')}
            >
              <span>＋ 追加 / 編集</span>
              <span className={styles.devTag} lang="en">
                DEV
              </span>
            </button>
          )}
        </div>
      </div>

      {filteredItems.length > 0 ? (
        <ul className={styles.grid} role="list">
          {filteredItems.map((item, idx) => (
            <GalleryCardThumb
              key={item.id}
              item={item}
              isLightboxOpen={isLightboxOpen}
              onOpen={() => setLightboxIndex(idx)}
            />
          ))}
        </ul>
      ) : (
        <div className={styles.empty}>
          <p>該当するメディア作品はまだ登録されていません。</p>
        </div>
      )}

      <MediaLightboxDialog
        items={filteredItems}
        activeIndex={isLightboxOpen ? lightboxIndex : null}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={(nextIdx) => setLightboxIndex(nextIdx)}
        onEditInDev={
          import.meta.env.DEV && !items
            ? (filename) => openDevEditor('edit', filename)
            : undefined
        }
      />

      {DevGalleryEditorDialog && devEditorState.open && (
        <Suspense fallback={null}>
          <DevGalleryEditorDialog
            open={devEditorState.open}
            items={allItems}
            initialTab={devEditorState.tab}
            initialFilename={devEditorState.filename}
            onClose={() => setDevEditorState((s) => ({ ...s, open: false }))}
            onMetaSaved={(filename, meta) => {
              setDevMetaOverrides((prev) => ({ ...prev, [filename]: meta }));
            }}
          />
        </Suspense>
      )}
    </div>
  );
};
