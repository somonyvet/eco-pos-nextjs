import moment from "moment";

export const convertToCalendar = (date: string | Date) => moment(date).calendar();
export const formatDate = (date: Date) => moment(date).format("yyyy-MM-dd");