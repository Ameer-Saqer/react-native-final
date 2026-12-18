import type { ImageSourcePropType } from 'react-native';
import type { ImageKey } from '../types/models';

// The only place that knows where each sample photo file is.
// The rest of the app refers to photos by ImageKey, which keeps the data plain and testable.
export const mediaSources: Record<ImageKey, ImageSourcePropType> = {
  photo1: require('../../assets/media/photo-1.jpg'),
  photo2: require('../../assets/media/photo-2.jpg'),
  photo3: require('../../assets/media/photo-3.jpg'),
  photo4: require('../../assets/media/photo-4.jpg'),
  photo5: require('../../assets/media/photo-5.jpg'),
  photo6: require('../../assets/media/photo-6.jpg'),
};
