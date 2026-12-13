import React from 'react';
import type { ArtworkVariant } from '../../data/portfolioData';
import { NomadCafeArtwork } from './NomadCafeArtwork';

export const WorkArtwork: React.FC<{ variant: ArtworkVariant }> = ({ variant }) => {
  switch (variant) {
    case 'nomad-cafe-info':
      return <NomadCafeArtwork />;
  }
};
