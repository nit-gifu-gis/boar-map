import { SERVER_URI } from './constants';
import { getAccessToken } from './currentUser';
import { isJibieDisposal, normalizeIndividualId, validateIndividualId } from './jibieId';
import {
  MyTraderInfo,
  TraderInfo,
  TraderList,
} from '../components/atomos/boarDetailForm/interface';

export { isJibieDisposal, normalizeIndividualId, validateIndividualId };

export const checkLuhn = (value: string): boolean => {
  if (value.length === 0) return false;
  return calcLuhn(value.slice(0, -1)) === parseInt(value.slice(-1));
};

const calcLuhn = (value: string): number => {
  const digits = value.split('');
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    const d = parseInt(digits[digits.length - 1 - i]);
    if (i % 2 == 0) {
      const v = d * 2;
      const d2 = `${v}`.split('');
      d2.forEach((d2_) => {
        sum = sum + parseInt(d2_);
      });
    } else {
      sum = sum + d;
    }
  }
  return (10 - (sum % 10)) % 10;
};

export const filterListByArea = (list?: TraderList, area?: string): TraderInfo[] => {
  if (!list) return [];

  const allList: TraderInfo[] = [];
  for (let i = 0; i < list.area.length; i++) {
    const t1 = list.area[i];
    const t2 = list.trader[t1];
    for (let j = 0; j < t2.length; j++) {
      const info = t2[j];
      info.area = t1;
      allList.push(info);
    }
  }

  // フィルターが指定されていない場合にはそのまま返す
  if (!area || area === ' ') return allList;

  return allList.filter((info) => info.area === area);
};

export const fetchTraderList = async (): Promise<TraderList> => {
  const inf = await fetch(SERVER_URI + '/Jibie/List', {
    headers: {
      'X-Access-Token': getAccessToken(),
    },
  });
  const jsn = await inf.json();
  return jsn;
};

export const getTraderByName = async (name: string, area?: string): Promise<TraderInfo | null> => {
  const list = await fetchTraderList();
  const hasAreaFilter = area != null && area !== ' ' && area !== '';
  if (hasAreaFilter && !list.area.includes(area)) {
    return null;
  }

  const targetAreas = hasAreaFilter ? [area] : list.area;
  for (const currentArea of targetAreas) {
    const traders = list.trader[currentArea] ?? [];
    for (const trader of traders) {
      if (trader.name === name) {
        trader.area = currentArea;
        return trader;
      }
    }
  }
  return null;
};

export const hasTrader = async (boars: Record<string, unknown>[]): Promise<boolean> => {
  const myInfo = await fetchTraderInfo();
  if (!myInfo) return false;

  for (let i = 0; i < boars.length; i++) {
    if (isJibieDisposal(boars[i]['処分方法'] as string | undefined)) {
      if (boars[i]['地域'] === myInfo.area && boars[i]['ジビエ業者'] === myInfo.info?.name)
        return true;
    }
  }
  return false;
};

export const fetchTraderInfo = async (): Promise<MyTraderInfo> => {
  const inf = await fetch(SERVER_URI + '/Jibie/Me', {
    headers: {
      'X-Access-Token': getAccessToken(),
    },
  });

  const jsn = (await inf.json()) as MyTraderInfo;
  if (jsn.area && jsn.info) jsn.info.area = jsn.area;

  return jsn;
};

export const includeTrader = (list: TraderInfo[], value: TraderInfo): boolean => {
  if (value === null || value === undefined) return false;

  return list.some((v) => v.code === value.code && v.name === value.name);
};
