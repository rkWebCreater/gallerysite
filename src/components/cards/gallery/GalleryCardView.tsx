import React from 'react';
import primitives from '../../../styles/primitives.module.css';
import { MediaGallery } from '../../gallery';
import styles from './GalleryCardView.module.css';

interface GalleryCardViewProps {
  isActive: boolean;
  onLightboxOpenChange?: (isOpen: boolean) => void;
}

export const GalleryCardView: React.FC<GalleryCardViewProps> = ({
  isActive,
  onLightboxOpenChange,
}) => {
  return (
    <div className={primitives.sectionLayout}>
      <div className={primitives.sectionHeading}>
        <div>
          <h2 className={primitives.sectionTitle}>
            <span className={primitives.sectionTitleEn} lang="en">
              Selected Gallery
            </span>
            <span className={primitives.sectionTitleJa}>
              厳選した動画・Webアプリ作品
            </span>
          </h2>
        </div>
        <p className={primitives.sectionCaption}>
          クリックで拡大再生・日英バージョン切替ができます。
        </p>
      </div>

      {isActive ? (
        <MediaGallery onLightboxOpenChange={onLightboxOpenChange} />
      ) : (
        <div className={styles.inactivePreview} aria-hidden="true" />
      )}
    </div>
  );
};
