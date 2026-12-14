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
              Design &amp; Video Gallery
            </span>
            <span className={primitives.sectionTitleJa}>
              これまでに制作したデザイン画像・動画アーカイブ
            </span>
          </h2>
        </div>
        <p className={primitives.sectionCaption}>
          これまでの制作物から厳選したデザイン画像・動画を紹介しています。クリックで拡大表示・再生できます。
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
