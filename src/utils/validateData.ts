export interface DateValidationOptions {
  allowFuture?: boolean;
}

export const checkDateError = (dateString: string, options?: DateValidationOptions) => {
  if (!dateString || dateString.trim() === '') {
    return '日付が入力されていません。';
  }
  const date = new Date(dateString);
  // 不正な日付
  if (Number.isNaN(date.getTime())) {
    return '日付が入力されていません。';
  }
  if (!options?.allowFuture) {
    // 今日の日付
    const today = new Date();
    if (compareDate(date, today) > 0) {
      // 未来の日付だったら不正
      return '未来の日付が入力されています。';
    }
  }
  return null;
};

export const compareDate = (date1: Date | string, date2: Date | string) => {
  const d1 = new Date(date1);
  const d2 = new Date(date2);

  const year1 = d1.getFullYear();
  const month1 = d1.getMonth() + 1;
  const day1 = d1.getDate();

  const year2 = d2.getFullYear();
  const month2 = d2.getMonth() + 1;
  const day2 = d2.getDate();

  if (year1 === year2) {
    if (month1 === month2) {
      if (day1 === day2) {
        return 0;
      } else {
        if (day1 > day2) {
          return 1;
        } else {
          return -1;
        }
      }
    } else {
      if (month1 > month2) {
        return 1;
      } else {
        return -1;
      }
    }
  } else {
    if (year1 > year2) {
      return 1;
    } else {
      return -1;
    }
  }
};

export const ignoreInvalidDate = (dateString: string) => {
  // 不正な日付は今日にする
  let date = new Date(dateString);
  if (date.toString() === 'Invalid Date') {
    date = new Date();
  }
  return date.getFullYear() + '-' + (date.getMonth() + 1) + '-' + date.getDate();
};

export const checkNumberError = (numString: string) => {
  if (numString == '') {
    return '入力されていません。';
  }
  const num = Number(numString);
  if (Number.isNaN(num)) {
    return '数値以外が入力されています。';
  }
  return null;
};
