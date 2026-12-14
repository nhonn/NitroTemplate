// Material Symbols Rounded (Apache 2.0), fill-based so Android converts them to VectorDrawables.
import type { ImageProps } from 'nitro-ui-renderer'
import acUnit from '../assets/icons/ac_unit.svg'
import add from '../assets/icons/add.svg'
import arrowBack from '../assets/icons/arrow_back.svg'
import barChart from '../assets/icons/bar_chart.svg'
import bedtime from '../assets/icons/bedtime.svg'
import bolt from '../assets/icons/bolt.svg'
import brush from '../assets/icons/brush.svg'
import check from '../assets/icons/check.svg'
import chevronRight from '../assets/icons/chevron_right.svg'
import cleaningServices from '../assets/icons/cleaning_services.svg'
import close from '../assets/icons/close.svg'
import code from '../assets/icons/code.svg'
import deleteIcon from '../assets/icons/delete.svg'
import diamond from '../assets/icons/diamond.svg'
import directionsRun from '../assets/icons/directions_run.svg'
import directionsWalk from '../assets/icons/directions_walk.svg'
import edit from '../assets/icons/edit.svg'
import editNote from '../assets/icons/edit_note.svg'
import emojiEvents from '../assets/icons/emoji_events.svg'
import favorite from '../assets/icons/favorite.svg'
import fitnessCenter from '../assets/icons/fitness_center.svg'
import localFireDepartment from '../assets/icons/local_fire_department.svg'
import localFlorist from '../assets/icons/local_florist.svg'
import lock from '../assets/icons/lock.svg'
import menuBook from '../assets/icons/menu_book.svg'
import musicNote from '../assets/icons/music_note.svg'
import nutrition from '../assets/icons/nutrition.svg'
import person from '../assets/icons/person.svg'
import pets from '../assets/icons/pets.svg'
import pill from '../assets/icons/pill.svg'
import psychology from '../assets/icons/psychology.svg'
import restartAlt from '../assets/icons/restart_alt.svg'
import restaurant from '../assets/icons/restaurant.svg'
import savings from '../assets/icons/savings.svg'
import selfImprovement from '../assets/icons/self_improvement.svg'
import shower from '../assets/icons/shower.svg'
import sportsGymnastics from '../assets/icons/sports_gymnastics.svg'
import star from '../assets/icons/star.svg'
import today from '../assets/icons/today.svg'
import translate from '../assets/icons/translate.svg'
import undo from '../assets/icons/undo.svg'
import waterDrop from '../assets/icons/water_drop.svg'
import wbTwilight from '../assets/icons/wb_twilight.svg'
import workspacePremium from '../assets/icons/workspace_premium.svg'

type IconImage = NonNullable<ImageProps['image']>

/** Icons a habit can use, in picker order. */
export const habitIcons = {
  directions_run: directionsRun,
  directions_walk: directionsWalk,
  fitness_center: fitnessCenter,
  sports_gymnastics: sportsGymnastics,
  self_improvement: selfImprovement,
  psychology: psychology,
  menu_book: menuBook,
  edit_note: editNote,
  water_drop: waterDrop,
  shower: shower,
  wb_twilight: wbTwilight,
  bedtime: bedtime,
  restaurant: restaurant,
  nutrition: nutrition,
  pill: pill,
  savings: savings,
  code: code,
  translate: translate,
  music_note: musicNote,
  brush: brush,
  cleaning_services: cleaningServices,
  local_florist: localFlorist,
  pets: pets,
  favorite: favorite,
} as const satisfies Record<string, IconImage>
export type IconName = keyof typeof habitIcons
export const habitIconNames = Object.keys(habitIcons) as IconName[]

export const icons = {
  add: add,
  arrowBack: arrowBack,
  barChart: barChart,
  check: check,
  chevronRight: chevronRight,
  close: close,
  delete: deleteIcon,
  diamond: diamond,
  edit: edit,
  emojiEvents: emojiEvents,
  localFireDepartment: localFireDepartment,
  lock: lock,
  person: person,
  restartAlt: restartAlt,
  star: star,
  acUnit: acUnit,
  today: today,
  undo: undo,
  workspacePremium: workspacePremium,
  bolt: bolt,
} as const satisfies Record<string, IconImage>
