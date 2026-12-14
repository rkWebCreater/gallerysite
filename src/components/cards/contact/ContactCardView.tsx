import React from 'react';
import { PORTFOLIO_PROFILE } from '../../../data/portfolioData';
import primitives from '../../../styles/primitives.module.css';
import { cx } from '../../../utils/classNames';
import styles from './ContactCardView.module.css';

export const ContactCardView: React.FC = () => {
  return (
    <div className={cx(primitives.sectionLayout, styles.contactLayout)}>
      <div className={styles.contactHero}>
        <span className={primitives.subEyebrow} lang="en">
          CONTACT — {PORTFOLIO_PROFILE.nameEn}
        </span>
        <h2 className={styles.contactTitle}>
          制作のご相談やご連絡はこちらからお気軽にお問い合わせください。
        </h2>
        <p className={styles.contactDesc}>
          Web制作、デザインビジュアル、動画クリエイティブなどに関するご連絡をお待ちしております。
        </p>
      </div>

      <div className={styles.contactFooterGrid}>
        <div>
          <h3 className={primitives.subEyebrow} lang="en">
            LINKS
          </h3>
          <ul className={styles.socialList} role="list">
            {PORTFOLIO_PROFILE.socials.map((soc) => (
              <li key={soc.label}>
                <a
                  href={soc.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.socialLink}
                >
                  <span className={styles.socialName} lang="en">
                    {soc.label}
                  </span>
                  <span className={styles.socialHandle} lang="en">
                    {soc.handle} ↗
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        {import.meta.env.DEV && (
          <div className={styles.colophonNote}>
            <h3 className={primitives.subEyebrow} lang="en">
              EDITING GUIDE
            </h3>
            <p className={styles.colophonHint}>
              ・<code className={primitives.inlineCode}>nomad-cafe-info</code> のURLやプロフィール文：
              <code className={primitives.inlineCode}>src/data/portfolioData.ts</code>
            </p>
            <p className={styles.colophonHint}>
              ・ギャラリーの画像・動画追加＆説明文編集：画面上の「＋ 追加 / 編集 DEV」または{' '}
              <code className={primitives.inlineCode}>src/assets/gallery/gallery-meta.json</code>
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
