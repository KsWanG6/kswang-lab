/**
 * Lab numbers shown across the site (home, people, join, industry, search descriptions).
 * They are counted from the publication and patent lists, so adding a paper or patent updates
 * every page. Only the h-index is typed by hand: publicationsMeta.hIndex in publications.ts.
 */
import { patents } from './achievements'
import { publications, publicationsMeta, roleOf } from './publications'

const years = publications.map((p) => p.year)

export const stats = {
  papers: publications.length,
  firstYear: Math.min(...years),
  lastYear: Math.max(...years),
  hIndex: publicationsMeta.hIndex,
  patents: patents.length,
  covers: publications.filter((p) => roleOf(p).cover).length,
}
