import { FeatureBase } from '@/types/features';
import { ListReturnOrigin } from '@/utils/listReturn';

export interface BoarTableProps {
  features: FeatureBase[];
  noteLabel: string;
  returnOrigin?: ListReturnOrigin;
}
