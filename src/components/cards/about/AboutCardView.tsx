import React from 'react';
import { PORTFOLIO_PROFILE } from '../../../data/portfolioData';
import primitives from '../../../styles/primitives.module.css';
import styles from './AboutCardView.module.css';

export const AboutCardView: React.FC = () => {
  return (
    <div className={primitives.sectionLayout}>
      <div className={primitives.sectionHeading}>
        <h2 className={primitives.sectionTitle}>
          <span className={primitives.sectionTitleEn} lang="en">
            About {PORTFOLIO_PROFILE.nameEn}
          </span>
          <span className={primitives.sectionTitleJa}>プロフィールと制作スタンス</span>
        </h2>
      </div>

      <div className={styles.aboutGrid}>
        <div className={styles.aboutBio}>
          <div className={styles.aboutPortrait} aria-hidden="true">
            <span className={styles.aboutMonogram} lang="en">
              {PORTFOLIO_PROFILE.monogram}
            </span>
            <div className={styles.aboutCaption}>
              <span className={styles.aboutCaptionName}>{PORTFOLIO_PROFILE.nameJa}</span>
              <span className={styles.aboutCaptionRole}>{PORTFOLIO_PROFILE.roleJa}</span>
            </div>
          </div>

          <div className={styles.aboutParagraphs}>
            {PORTFOLIO_PROFILE.bioParagraphs.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>
        </div>

        <div className={styles.aboutPrinciples}>
          <h3 className={primitives.subEyebrow}>大切にしている3つの視点</h3>
          <ol className={styles.principlesList} role="list">
            {PORTFOLIO_PROFILE.principles.map((item) => (
              <li key={item.label} className={styles.principlesItem}>
                <span className={styles.principlesLabel} lang="en">
                  {item.label}
                </span>
                <p className={styles.principlesText}>{item.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
};
