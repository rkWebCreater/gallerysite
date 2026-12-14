import React from 'react';
import { SERVICE_GROUPS } from '../../../data/portfolioData';
import primitives from '../../../styles/primitives.module.css';
import { cx } from '../../../utils/classNames';
import styles from './ServiceCardView.module.css';

export const ServiceCardView: React.FC = () => {
  return (
    <div className={cx(primitives.sectionLayout, styles.serviceLayout)}>
      <div className={cx(primitives.sectionHeading, styles.serviceHeading)}>
        <h2 className={primitives.sectionTitle}>
          <span className={primitives.sectionTitleEn} lang="en">
            Service
          </span>
          <span className={primitives.sectionTitleJa}>制作領域・スキル</span>
        </h2>
        <p className={primitives.sectionCaption}>
          Webサイト設計・デザイン画像・動画コンテンツまで、目的に応じて柔軟に制作します。
        </p>
      </div>

      <div className={styles.serviceList}>
        {SERVICE_GROUPS.map((group) => (
          <section key={group.id} className={styles.serviceRow}>
            <div className={styles.serviceHead}>
              <span className={styles.serviceNum} lang="en">
                {group.index}
              </span>
              <div>
                <h3 className={styles.serviceTitleEn} lang="en">
                  {group.titleEn}
                </h3>
                <p className={styles.serviceTitleJa}>{group.titleJa}</p>
              </div>
            </div>

            <p className={styles.serviceDesc}>{group.description}</p>

            <ul className={cx(primitives.tagList, styles.serviceTags)} role="list">
              {group.items.map((skill) => (
                <li key={skill} className={cx(primitives.tagChip, styles.serviceTag)} lang="en">
                  {skill}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
};
