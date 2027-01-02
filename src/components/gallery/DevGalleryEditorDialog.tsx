import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  formatTitleFromFilename,
  type GalleryAssetMeta,
  type GalleryItem,
} from '../../data/galleryData';
import primitives from '../../styles/primitives.module.css';
import { cx } from '../../utils/classNames';
import { getCurrentYear } from '../../utils/date';
import { ModalDialog } from '../ui/ModalDialog';
import styles from './DevGalleryEditorDialog.module.css';

export type DevEditorTab = 'edit' | 'upload';

export interface DevGalleryEditorDialogProps {
  open: boolean;
  items: GalleryItem[];
  initialTab?: DevEditorTab;
  initialFilename?: string | null;
  onClose: () => void;
  onMetaSaved: (filename: string, meta: GalleryAssetMeta) => void;
}

interface FormFields {
  title: string;
  category: string;
  year: string;
  description: string;
  toolsText: string;
}

const EMPTY_FORM: FormFields = {
  title: '',
  category: '',
  year: '',
  description: '',
  toolsText: '',
};

const ACCEPT_MEDIA =
  '.png,.jpg,.jpeg,.webp,.avif,.gif,.svg,.mp4,.webm,.mov,.m4v,image/*,video/*';

function parseToolsText(text: string): string[] {
  return text
    .split(/[,、]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function formToMeta(form: FormFields, preservedAlt?: string): GalleryAssetMeta {
  const tools = parseToolsText(form.toolsText);
  return {
    title: form.title.trim() || undefined,
    category: form.category.trim() || undefined,
    year: form.year.trim() || undefined,
    description: form.description.trim() || undefined,
    tools: tools.length > 0 ? tools : undefined,
    alt: preservedAlt?.trim() || undefined,
  };
}

function itemToForm(item: GalleryItem): FormFields {
  return {
    title: item.title ?? '',
    category: item.category ?? '',
    year: item.year ?? '',
    description: item.description ?? '',
    toolsText: item.tools?.join(', ') ?? '',
  };
}

function formatFileSize(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

interface MetaFormFieldsProps {
  form: FormFields;
  onChange: React.Dispatch<React.SetStateAction<FormFields>>;
  categoryListId: string;
  titlePlaceholder: string;
  descriptionPlaceholder: string;
  toolsPlaceholder: string;
}

const MetaFormFields: React.FC<MetaFormFieldsProps> = ({
  form,
  onChange,
  categoryListId,
  titlePlaceholder,
  descriptionPlaceholder,
  toolsPlaceholder,
}) => (
  <>
    <div className={styles.fieldGrid}>
      <label className={styles.field}>
        <span className={styles.label}>タイトル</span>
        <input
          type="text"
          className={styles.input}
          value={form.title}
          onChange={(e) => onChange((f) => ({ ...f, title: e.target.value }))}
          placeholder={titlePlaceholder}
        />
      </label>

      <label className={styles.field}>
        <span className={styles.label}>カテゴリ</span>
        <input
          type="text"
          list={categoryListId}
          className={styles.input}
          value={form.category}
          onChange={(e) => onChange((f) => ({ ...f, category: e.target.value }))}
          placeholder="例: Web Design"
        />
      </label>

      <label className={styles.field}>
        <span className={styles.label}>制作年（任意）</span>
        <input
          type="text"
          className={styles.input}
          value={form.year}
          onChange={(e) => onChange((f) => ({ ...f, year: e.target.value }))}
          placeholder={`例: ${getCurrentYear()}`}
        />
      </label>
    </div>

    <label className={styles.field}>
      <span className={styles.label}>説明文（クリック時のモーダルに表示）</span>
      <textarea
        className={styles.textarea}
        rows={4}
        value={form.description}
        onChange={(e) => onChange((f) => ({ ...f, description: e.target.value }))}
        placeholder={descriptionPlaceholder}
      />
    </label>

    <label className={styles.field}>
      <span className={styles.label}>使用ツール（カンマ区切り・任意）</span>
      <input
        type="text"
        className={styles.input}
        value={form.toolsText}
        onChange={(e) => onChange((f) => ({ ...f, toolsText: e.target.value }))}
        placeholder={toolsPlaceholder}
      />
    </label>
  </>
);

export const DevGalleryEditorDialog: React.FC<DevGalleryEditorDialogProps> = ({
  open,
  items,
  initialTab = 'edit',
  initialFilename = null,
  onClose,
  onMetaSaved,
}) => {
  const titleId = useId();
  const categoryListId = useId();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const assetItems = useMemo(
    () => items.filter((item): item is GalleryItem & { assetFilename: string } => Boolean(item.assetFilename)),
    [items]
  );

  const [tab, setTab] = useState<DevEditorTab>(initialTab);
  const [selectedFilename, setSelectedFilename] = useState<string>('');
  const [editForm, setEditForm] = useState<FormFields>(EMPTY_FORM);

  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadPreviewUrl, setUploadPreviewUrl] = useState<string | null>(null);
  const [uploadForm, setUploadForm] = useState<FormFields>(EMPTY_FORM);
  const [optimizeOnUpload, setOptimizeOnUpload] = useState(true);
  const [isDragOver, setIsDragOver] = useState(false);

  const [isSaving, setIsSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const prevOpenRef = useRef(false);
  const assetItemsRef = useRef(assetItems);
  assetItemsRef.current = assetItems;

  // モーダルを開いた瞬間だけ初期タブと対象アイテムを同期
  // （保存後の assetItems 更新で成功メッセージや選択中ファイルがリセットされるのを防ぐ）
  useEffect(() => {
    const justOpened = open && !prevOpenRef.current;
    prevOpenRef.current = open;
    if (!justOpened) return;

    setStatusMessage(null);
    const currentAssets = assetItemsRef.current;
    const hasAssets = currentAssets.length > 0;
    const nextTab: DevEditorTab = !hasAssets ? 'upload' : initialTab;
    setTab(nextTab);

    if (hasAssets) {
      const target =
        (initialFilename && currentAssets.find((i) => i.assetFilename === initialFilename)) ||
        currentAssets[0];
      setSelectedFilename(target.assetFilename);
      setEditForm(itemToForm(target));
    } else {
      setSelectedFilename('');
      setEditForm(EMPTY_FORM);
    }
  }, [open, initialTab, initialFilename]);

  // アップロード用プレビュー ObjectURL の生成と破棄
  useEffect(() => {
    if (!uploadFile) {
      setUploadPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(uploadFile);
    setUploadPreviewUrl(url);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [uploadFile]);

  const selectedItem = useMemo(
    () => assetItems.find((i) => i.assetFilename === selectedFilename) ?? null,
    [assetItems, selectedFilename]
  );

  const handleSelectExisting = (filename: string) => {
    setSelectedFilename(filename);
    setStatusMessage(null);
    const found = assetItems.find((i) => i.assetFilename === filename);
    if (found) {
      setEditForm(itemToForm(found));
    }
  };

  const handlePickUploadFile = (file: File | null) => {
    setStatusMessage(null);
    setUploadFile(file);
    if (!file) {
      setUploadForm(EMPTY_FORM);
      return;
    }
    const isVideo = file.type.startsWith('video/') || /\.(mp4|webm|mov|m4v)$/i.test(file.name);
    setUploadForm({
      title: formatTitleFromFilename(file.name),
      category: isVideo ? 'Web Ad / Video' : 'Web Design',
      year: String(new Date().getFullYear()),
      description: '',
      toolsText: '',
    });
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFilename) return;

    setIsSaving(true);
    setStatusMessage(null);
    try {
      const meta = formToMeta(editForm, selectedItem?.alt);
      const res = await fetch('/__dev/gallery/meta', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filename: selectedFilename, meta }),
      });
      const json = (await res.json()) as { ok?: boolean; meta?: GalleryAssetMeta; error?: string };
      if (!res.ok || !json.ok) {
        throw new Error(json.error || '保存に失敗しました');
      }
      onMetaSaved(selectedFilename, json.meta ?? meta);
      setStatusMessage({
        type: 'success',
        text: `「${selectedFilename}」の説明を gallery-meta.json に保存しました`,
      });
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : '保存中にエラーが発生しました',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleUploadAndSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFile) {
      setStatusMessage({ type: 'error', text: '追加する画像または動画を選択してください' });
      return;
    }

    setIsSaving(true);
    setStatusMessage(null);
    try {
      const uploadRes = await fetch(
        `/__dev/gallery/upload?filename=${encodeURIComponent(uploadFile.name)}&optimize=${
          optimizeOnUpload ? '1' : '0'
        }`,
        {
          method: 'POST',
          body: uploadFile,
        }
      );
      const uploadJson = (await uploadRes.json()) as {
        ok?: boolean;
        filename?: string;
        originalSize?: number;
        savedSize?: number;
        optimized?: boolean;
        error?: string;
      };
      if (!uploadRes.ok || !uploadJson.ok || !uploadJson.filename) {
        throw new Error(uploadJson.error || 'ファイルのアップロードに失敗しました');
      }

      const savedFilename = uploadJson.filename;
      const meta = formToMeta(uploadForm);
      const metaRes = await fetch('/__dev/gallery/meta', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filename: savedFilename, meta }),
      });
      const metaJson = (await metaRes.json()) as {
        ok?: boolean;
        meta?: GalleryAssetMeta;
        error?: string;
      };
      if (!metaRes.ok || !metaJson.ok) {
        throw new Error(metaJson.error || 'メタデータの保存に失敗しました');
      }

      onMetaSaved(savedFilename, metaJson.meta ?? meta);
      setUploadFile(null);
      setUploadForm(EMPTY_FORM);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      const sizeSummary =
        uploadJson.optimized &&
        typeof uploadJson.originalSize === 'number' &&
        typeof uploadJson.savedSize === 'number'
          ? `（${formatFileSize(uploadJson.originalSize)} → ${formatFileSize(
              uploadJson.savedSize
            )} に軽量化）`
          : '';
      setStatusMessage({
        type: 'success',
        text: `「${savedFilename}」を追加し、説明文を保存しました${sizeSummary}`,
      });
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : '追加中にエラーが発生しました',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const isUploadVideo = Boolean(
    uploadFile &&
      (uploadFile.type.startsWith('video/') || /\.(mp4|webm|mov|m4v)$/i.test(uploadFile.name))
  );

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      titleId={titleId}
      closeLabel="ローカル編集パネルを閉じる"
      dialogClassName={styles.dialog}
      innerClassName={styles.inner}
      meta={
        <>
          <span className={styles.devPill} lang="en">
            DEV ONLY
          </span>
          <span aria-hidden="true">·</span>
          <span>ローカルギャラリー編集（本番ビルドには含まれません）</span>
        </>
      }
    >
      <div className={styles.headerBlock}>
        <h2 id={titleId} className={styles.heading}>
          ギャラリー作品の追加・説明文編集
        </h2>
        <div className={styles.tabs} role="tablist" aria-label="編集モード">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'edit'}
            className={cx(styles.tabBtn, tab === 'edit' && styles.tabBtnActive)}
            disabled={assetItems.length === 0}
            onClick={() => {
              setTab('edit');
              setStatusMessage(null);
            }}
          >
            既存作品を編集 ({assetItems.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'upload'}
            className={cx(styles.tabBtn, tab === 'upload' && styles.tabBtnActive)}
            onClick={() => {
              setTab('upload');
              setStatusMessage(null);
            }}
          >
            ＋ 新しい画像・動画を追加
          </button>
        </div>
      </div>

      <datalist id={categoryListId}>
        <option value="Web Ad / Video" />
        <option value="Web App / Demo" />
        <option value="Web Design" />
        <option value="Ad Banner" />
        <option value="Design / Visual" />
      </datalist>

      {tab === 'edit' && selectedItem && (
        <form className={styles.form} onSubmit={handleSaveEdit}>
          <div className={styles.assetSelectorRow}>
            <div className={styles.previewThumb}>
              {selectedItem.src &&
                (selectedItem.type === 'video' ? (
                  selectedItem.poster || selectedItem.thumbSrc ? (
                    <img
                      src={selectedItem.poster ?? selectedItem.thumbSrc}
                      alt=""
                      decoding="async"
                    />
                  ) : (
                    <video src={selectedItem.src} muted playsInline preload="metadata" />
                  )
                ) : (
                  <img src={selectedItem.src} alt="" decoding="async" />
                ))}
            </div>

            <label className={styles.field}>
              <span className={styles.label}>編集するファイル</span>
              <select
                className={styles.input}
                value={selectedFilename}
                onChange={(e) => handleSelectExisting(e.target.value)}
              >
                {assetItems.map((asset) => (
                  <option key={asset.assetFilename} value={asset.assetFilename}>
                    {asset.assetFilename} — {asset.title}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <MetaFormFields
            form={editForm}
            onChange={setEditForm}
            categoryListId={categoryListId}
            titlePlaceholder="例: onigiri HP"
            descriptionPlaceholder="ターゲット、デザインの狙い、配色の工夫などを記入してください"
            toolsPlaceholder="例: Figma, Photoshop, Illustrator"
          />

          {statusMessage && (
            <p
              className={cx(
                styles.status,
                statusMessage.type === 'error' ? styles.statusError : styles.statusSuccess
              )}
              role="status"
            >
              {statusMessage.text}
            </p>
          )}

          <div className={styles.actions}>
            <button
              type="button"
              className={cx(primitives.button, primitives.buttonGhost)}
              onClick={onClose}
            >
              閉じる
            </button>
            <button
              type="submit"
              className={cx(primitives.button, primitives.buttonSolid)}
              disabled={isSaving}
            >
              {isSaving ? '保存中…' : '変更を保存'}
            </button>
          </div>
        </form>
      )}

      {tab === 'upload' && (
        <form className={styles.form} onSubmit={handleUploadAndSave}>
          <div
            className={cx(styles.dropzone, isDragOver && styles.dropzoneActive)}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragOver(true);
            }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragOver(false);
              const dropped = e.dataTransfer.files?.[0] ?? null;
              if (dropped) handlePickUploadFile(dropped);
            }}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept={ACCEPT_MEDIA}
              className={styles.fileInput}
              onChange={(e) => handlePickUploadFile(e.target.files?.[0] ?? null)}
            />
            {uploadFile && uploadPreviewUrl ? (
              <div className={styles.uploadPreviewRow}>
                <div className={styles.previewThumb}>
                  {isUploadVideo ? (
                    <video src={uploadPreviewUrl} muted playsInline preload="metadata" />
                  ) : (
                    <img src={uploadPreviewUrl} alt="" />
                  )}
                </div>
                <div className={styles.uploadFileMeta}>
                  <strong>{uploadFile.name}</strong>
                  <span>{formatFileSize(uploadFile.size)}</span>
                  <button
                    type="button"
                    className={styles.changeFileBtn}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    別のファイルを選び直す
                  </button>
                </div>
              </div>
            ) : (
              <div className={styles.dropzonePrompt}>
                <p>ここに画像・動画をドラッグ＆ドロップ、またはクリックして選択</p>
                <span>対応形式: PNG / JPG / WebP / SVG / GIF / MP4 / WebM / MOV</span>
                <button
                  type="button"
                  className={cx(primitives.button, primitives.buttonGhost, primitives.buttonSmall)}
                  onClick={() => fileInputRef.current?.click()}
                >
                  ファイルを選択
                </button>
              </div>
            )}
          </div>

          <MetaFormFields
            form={uploadForm}
            onChange={setUploadForm}
            categoryListId={categoryListId}
            titlePlaceholder="ファイル選択で自動入力"
            descriptionPlaceholder="作品のコンセプトや工夫した点などを記入してください"
            toolsPlaceholder="例: Figma, After Effects"
          />

          <label className={styles.checkboxRow}>
            <input
              type="checkbox"
              checked={optimizeOnUpload}
              onChange={(e) => setOptimizeOnUpload(e.target.checked)}
            />
            <span>
              Web用に自動軽量化（動画の高速再生対応＋サムネイル自動生成／大容量画像のWebP化）
            </span>
          </label>

          {statusMessage && (
            <p
              className={cx(
                styles.status,
                statusMessage.type === 'error' ? styles.statusError : styles.statusSuccess
              )}
              role="status"
            >
              {statusMessage.text}
            </p>
          )}

          <div className={styles.actions}>
            <button
              type="button"
              className={cx(primitives.button, primitives.buttonGhost)}
              onClick={onClose}
            >
              閉じる
            </button>
            <button
              type="submit"
              className={cx(primitives.button, primitives.buttonSolid)}
              disabled={isSaving || !uploadFile}
            >
              {isSaving
                ? optimizeOnUpload
                  ? '軽量化・追加中…'
                  : '追加中…'
                : '追加して保存'}
            </button>
          </div>
        </form>
      )}
    </ModalDialog>
  );
};

export default DevGalleryEditorDialog;
