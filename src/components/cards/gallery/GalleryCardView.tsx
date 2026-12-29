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
        <h2 className={primitives.sectionTitle}>
          <span className={primitives.sectionTitleEn} lang="en">
            Archive
          </span>
          <span className={primitives.sectionTitleJa}>作品一覧</span>
        </h2>
        <p className={primitives.sectionCaption}>
          代表実績を含む全作品をカテゴリ別に視聴できます。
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
