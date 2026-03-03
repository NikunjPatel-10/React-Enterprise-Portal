import moment from 'moment';

export function getActivityDateRange(option: string) {
  let startDate: string | undefined;
  let endDate: string | undefined;

  const formatUTC = (m: moment.Moment) => m.format('YYYY-MM-DD[T]HH:mm:ss[Z]');

  switch (option) {
    case 'Last week': {
      const start = moment.utc().subtract(1, 'weeks').startOf('isoWeek'); // UTC midnight
      const end = moment.utc().subtract(1, 'weeks').endOf('isoWeek').hour(23).minute(59).second(59); // UTC 23:59:59
      startDate = formatUTC(start);
      endDate = formatUTC(end);
      break;
    }
    case 'Last 30 days': {
      const start = moment.utc().subtract(30, 'days').startOf('day');
      const end = moment.utc().endOf('day');
      startDate = formatUTC(start);
      endDate = formatUTC(end);
      break;
    }
    case 'Last 3 months': {
      const start = moment.utc().subtract(3, 'months').startOf('day');
      const end = moment.utc().endOf('day');
      startDate = formatUTC(start);
      endDate = formatUTC(end);
      break;
    }
    case 'Last 6 months': {
      const start = moment.utc().subtract(6, 'months').startOf('day');
      const end = moment.utc().endOf('day');
      startDate = formatUTC(start);
      endDate = formatUTC(end);
      break;
    }
    case 'Last 12 months': {
      const start = moment.utc().subtract(12, 'months').startOf('day');
      const end = moment.utc().endOf('day');
      startDate = formatUTC(start);
      endDate = formatUTC(end);
      break;
    }
    default:
      startDate = undefined;
      endDate = undefined;
  }

  return { startDate, endDate };
}
