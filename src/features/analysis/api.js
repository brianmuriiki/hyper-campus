import { api } from '../../lib/api'
export async function getStudyTimeByDay(days = 7) { return (await api(`/analysis/study-time/day?days=${days}`)).days }
export async function getStudyTimeByUnit() { return (await api('/analysis/study-time/unit')).units }
