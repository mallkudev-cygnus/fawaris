<script setup lang="ts">
import { computed, ref } from 'vue'

type CalendarViewName = 'month' | 'week' | 'day'

interface Props {
  /** Vista inicial del calendario */
  initialView?: CalendarViewName
}

const props = withDefaults(defineProps<Props>(), {
  initialView: 'month',
})

defineOptions({ name: 'CommonCalendar' })

const view = ref<CalendarViewName>(props.initialView)

// "Hoy" demo, fiel al prototipo: viernes 24 de octubre de 2025.
const TODAY = new Date(2025, 9, 24)
const cursor = ref(new Date(TODAY))
const selectedDate = ref(new Date(TODAY))

const MONTHS = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
]
const WEEKDAYS_SHORT = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
const WEEKDAYS_INITIALS = ['L', 'M', 'X', 'J', 'V', 'S', 'D']

// Eventos demo por fecha ISO (colores de los puntos del prototipo).
const EVENTS: Record<string, string[]> = {
  '2025-10-03': ['bg-secondary'],
  '2025-10-07': ['bg-primary'],
  '2025-10-10': ['bg-error'],
  '2025-10-15': ['bg-secondary'],
  '2025-10-17': ['bg-error'],
  '2025-10-21': ['bg-primary'],
  '2025-10-23': ['bg-error'],
  '2025-10-24': ['bg-error', 'bg-secondary', 'bg-primary'],
  '2025-10-31': ['bg-secondary'],
}

interface DayCell {
  date: Date
  day: number
  inMonth: boolean
  isToday: boolean
  isSelected: boolean
  isWeekend: boolean
  dots: string[]
}

const isoDate = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate()

const dotsFor = (date: Date): string[] => EVENTS[isoDate(date)] ?? []

const monthLabel = computed(
  () => `${MONTHS[cursor.value.getMonth()]} ${cursor.value.getFullYear()}`,
)

// Grilla del mes (semana inicia en lunes, número de semanas variable).
const monthCells = computed<DayCell[]>(() => {
  const year = cursor.value.getFullYear()
  const month = cursor.value.getMonth()
  const first = new Date(year, month, 1)
  const offset = (first.getDay() + 6) % 7
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const weeks = Math.ceil((offset + daysInMonth) / 7)
  const cells: DayCell[] = []

  for (let i = 0; i < weeks * 7; i += 1) {
    const date = new Date(year, month, 1 - offset + i)
    const column = i % 7
    cells.push({
      date,
      day: date.getDate(),
      inMonth: date.getMonth() === month,
      isToday: sameDay(date, TODAY),
      isSelected: sameDay(date, selectedDate.value),
      isWeekend: column >= 5,
      dots: dotsFor(date),
    })
  }

  return cells
})

interface WeekDay {
  date: Date
  label: string
  day: number
  isToday: boolean
  isSelected: boolean
  isWeekend: boolean
  dots: string[]
}

// Semana (lunes a domingo) de la fecha seleccionada.
const weekDays = computed<WeekDay[]>(() => {
  const date = selectedDate.value
  const offset = (date.getDay() + 6) % 7
  const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate() - offset)

  return Array.from({ length: 7 }, (_, i) => {
    const day = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i)
    return {
      date: day,
      label: WEEKDAYS_SHORT[i] as string,
      day: day.getDate(),
      isToday: sameDay(day, TODAY),
      isSelected: sameDay(day, selectedDate.value),
      isWeekend: i >= 5,
      dots: dotsFor(day),
    }
  })
})

// Carrusel de 5 días centrado en la fecha seleccionada.
const dayCarousel = computed(() => {
  const date = selectedDate.value
  return Array.from({ length: 5 }, (_, i) => {
    const day = new Date(date.getFullYear(), date.getMonth(), date.getDate() + (i - 2))
    const weekday = (day.getDay() + 6) % 7
    return {
      date: day,
      label: WEEKDAYS_SHORT[weekday] as string,
      day: day.getDate(),
      isSelected: i === 2,
    }
  })
})

const viewTabs: { key: CalendarViewName; label: string }[] = [
  { key: 'month', label: 'Mes' },
  { key: 'week', label: 'Semana' },
  { key: 'day', label: 'Día' },
]

const selectDay = (date: Date) => {
  selectedDate.value = new Date(date)
}

const prevMonth = () => {
  cursor.value = new Date(cursor.value.getFullYear(), cursor.value.getMonth() - 1, 1)
}

const nextMonth = () => {
  cursor.value = new Date(cursor.value.getFullYear(), cursor.value.getMonth() + 1, 1)
}

const goToday = () => {
  cursor.value = new Date(TODAY)
  selectedDate.value = new Date(TODAY)
}
</script>

<template>
  <div class="flex flex-col w-full">
    <!-- Sub-header de navegación temporal -->
    <div
      class="px-space-md pt-space-xs pb-space-sm bg-surface-container-lowest shadow-sm flex flex-col gap-space-xs"
    >
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-1.5">
          <button
            class="flex items-center gap-1 py-1 px-2 rounded-lg hover:bg-surface-container-low transition-colors text-left"
            type="button"
          >
            <span class="text-title-md font-title-md text-on-surface font-bold">{{
              monthLabel
            }}</span>
            <span class="material-symbols-outlined text-[18px] text-on-surface-variant"
              >arrow_drop_down</span
            >
          </button>
          <button
            class="bg-surface-container text-primary hover:bg-primary hover:text-on-primary transition-all px-2.5 py-1 rounded-full text-label-sm font-label-sm font-semibold active:scale-95"
            type="button"
            @click="goToday"
          >
            Hoy
          </button>
        </div>
        <div class="flex items-center gap-0.5">
          <button
            aria-label="Mes anterior"
            class="w-8 h-8 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low active:scale-90 transition-all"
            type="button"
            @click="prevMonth"
          >
            <span class="material-symbols-outlined text-[19px]">chevron_left</span>
          </button>
          <button
            aria-label="Mes siguiente"
            class="w-8 h-8 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low active:scale-90 transition-all"
            type="button"
            @click="nextMonth"
          >
            <span class="material-symbols-outlined text-[19px]">chevron_right</span>
          </button>
          <button
            aria-label="Buscar eventos"
            class="w-8 h-8 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container-low active:scale-90 transition-all ml-1"
            type="button"
          >
            <span class="material-symbols-outlined text-[19px]">search</span>
          </button>
        </div>
      </div>

      <!-- Segmented control Mes / Semana / Día -->
      <div class="flex items-center bg-surface-container-low p-1 rounded-xl">
        <button
          v-for="tab in viewTabs"
          :key="tab.key"
          class="flex-1 py-1.5 rounded-lg text-label-md font-label-md text-center transition-all"
          :class="
            view === tab.key
              ? 'font-semibold bg-surface-container-lowest text-primary shadow-sm'
              : 'font-medium text-on-surface-variant hover:text-on-surface'
          "
          type="button"
          @click="view = tab.key"
        >
          {{ tab.label }}
        </button>
      </div>
    </div>

    <div class="flex flex-col w-full p-space-sm pb-24">
      <!-- 1. VISTA MES -->
      <div v-show="view === 'month'" class="flex flex-col gap-space-sm w-full">
        <div
          class="bg-surface-container-lowest rounded-2xl p-space-sm shadow-sm flex flex-col gap-1.5"
        >
          <div class="grid grid-cols-7 text-center">
            <span
              v-for="initial in WEEKDAYS_INITIALS"
              :key="initial"
              class="text-label-sm font-label-sm text-outline font-semibold"
              >{{ initial }}</span
            >
          </div>
          <div class="grid grid-cols-7 gap-y-1 text-center items-center">
            <button
              v-for="cell in monthCells"
              :key="isoDate(cell.date)"
              class="py-1 flex flex-col items-center justify-center"
              type="button"
              @click="selectDay(cell.date)"
            >
              <template v-if="cell.isSelected">
                <span
                  class="w-7 h-7 rounded-full bg-primary text-on-primary font-bold flex items-center justify-center text-body-sm font-body-sm shadow-sm scale-105"
                  >{{ cell.day }}</span
                >
                <div class="flex gap-0.5 mt-0.5">
                  <span
                    v-for="(dot, i) in cell.dots"
                    :key="i"
                    class="w-1 h-1 rounded-full"
                    :class="dot"
                  ></span>
                </div>
              </template>
              <template v-else>
                <span
                  class="text-body-sm font-body-sm"
                  :class="
                    !cell.inMonth
                      ? 'opacity-30 text-on-surface-variant'
                      : cell.isWeekend
                        ? 'text-outline'
                        : 'text-on-surface'
                  "
                  >{{ cell.day }}</span
                >
                <span
                  v-if="cell.dots.length"
                  class="w-1 h-1 rounded-full"
                  :class="cell.dots[0]"
                ></span>
              </template>
            </button>
          </div>
        </div>
      </div>

      <!-- 2. VISTA SEMANA -->
      <div v-show="view === 'week'" class="flex flex-col gap-2 w-full">
        <div class="bg-surface-container-lowest rounded-2xl p-2 shadow-sm">
          <div class="grid grid-cols-7 gap-1 text-center">
            <button
              v-for="day in weekDays"
              :key="isoDate(day.date)"
              class="flex flex-col items-center py-1 rounded-xl"
              type="button"
              @click="selectDay(day.date)"
            >
              <span
                class="text-label-sm font-label-sm"
                :class="day.isSelected ? 'text-primary-fixed font-semibold' : 'text-outline'"
                >{{ day.label }}</span
              >
              <span
                class="text-title-sm font-title-sm"
                :class="
                  day.isSelected
                    ? 'font-bold'
                    : day.isToday || !day.isWeekend
                      ? 'font-semibold text-on-surface'
                      : 'font-medium text-outline'
                "
                >{{ day.day }}</span
              >
              <span
                v-if="day.isSelected || day.dots.length"
                class="w-1 h-1 rounded-full mt-0.5"
                :class="day.isSelected ? 'bg-secondary-fixed' : day.dots[0]"
              ></span>
            </button>
          </div>
        </div>

        <!-- Rejilla semanal por horas (contenido demo) -->
        <div
          class="bg-surface-container-lowest rounded-2xl p-space-sm shadow-sm flex flex-col relative overflow-hidden"
        >
          <div
            class="mb-2 bg-secondary-container/60 text-on-secondary-container px-2.5 py-1.5 rounded-lg flex items-center justify-between"
          >
            <div class="flex items-center gap-1.5">
              <span class="material-symbols-outlined text-[16px] text-secondary">festival</span>
              <span class="text-label-sm font-label-sm font-bold">Día de la Canción Criolla</span>
            </div>
            <span class="text-label-sm font-label-sm text-secondary font-medium"
              >Viernes todo el día</span
            >
          </div>

          <div class="flex flex-col space-y-3 relative">
            <div class="flex items-start gap-2 min-h-[58px]">
              <span class="text-label-sm font-label-sm text-outline w-10 text-right pt-0.5"
                >08:00</span
              >
              <div class="flex-1 grid grid-cols-5 gap-1.5">
                <div
                  class="col-span-2 bg-surface-container-low rounded-lg p-1.5 flex flex-col justify-center"
                >
                  <span class="text-label-sm font-label-sm text-outline truncate"
                    >Lun 20 • Formación</span
                  >
                </div>
                <div
                  class="col-span-3 bg-error-container text-on-error-container rounded-lg p-2 flex flex-col justify-center shadow-xs"
                >
                  <div class="flex items-center justify-between">
                    <span class="text-label-sm font-label-sm font-bold truncate"
                      >Vie 24 • Examen Mate</span
                    >
                    <span class="text-label-sm font-label-sm font-semibold">2h</span>
                  </div>
                  <span class="text-label-sm font-label-sm text-error truncate"
                    >Aula Magna (1° a 5°)</span
                  >
                </div>
              </div>
            </div>

            <div class="flex items-center gap-2">
              <span class="text-label-sm font-label-sm text-outline w-10 text-right">10:00</span>
              <div
                class="flex-1 bg-surface-container-low/70 py-1 px-3 rounded-md flex items-center justify-between"
              >
                <span class="text-label-sm font-label-sm text-on-surface-variant font-medium"
                  >Recreo General Escolar</span
                >
                <span class="text-label-sm font-label-sm text-outline">30 min</span>
              </div>
            </div>

            <div class="flex items-start gap-2 min-h-[58px] relative">
              <div
                class="absolute left-10 right-0 top-3 flex items-center z-10 pointer-events-none"
              >
                <div class="w-2.5 h-2.5 rounded-full bg-error shrink-0 -ml-1"></div>
                <div class="h-[2px] w-full bg-error/70"></div>
              </div>
              <span class="text-label-sm font-label-sm font-bold text-error w-10 text-right pt-0.5"
                >11:30</span
              >
              <div class="flex-1 grid grid-cols-5 gap-1.5 pt-2">
                <div class="col-span-1"></div>
                <div
                  class="col-span-4 bg-surface-container-high rounded-lg p-2 flex flex-col justify-center shadow-xs"
                >
                  <div class="flex items-center justify-between">
                    <span class="text-label-sm font-label-sm font-bold text-primary truncate"
                      >Taller Crianza Digital</span
                    >
                    <span class="text-label-sm font-label-sm text-on-surface-variant font-semibold"
                      >Vie 24</span
                    >
                  </div>
                  <span class="text-label-sm font-label-sm text-on-surface-variant truncate"
                    >Auditorio • Padres de Familia</span
                  >
                </div>
              </div>
            </div>

            <div class="flex items-center gap-2">
              <span class="text-label-sm font-label-sm text-outline w-10 text-right">13:30</span>
              <div class="flex-1 bg-surface-container-low/50 py-1 px-3 rounded-md">
                <span class="text-label-sm font-label-sm text-outline"
                  >Horario de Salida Inicial &amp; Almuerzo</span
                >
              </div>
            </div>

            <div class="flex items-start gap-2 min-h-[52px]">
              <span class="text-label-sm font-label-sm text-outline w-10 text-right pt-0.5"
                >15:00</span
              >
              <div class="flex-1 grid grid-cols-5 gap-1.5">
                <div
                  class="col-span-3 bg-surface-container-highest rounded-lg p-2 flex flex-col justify-center"
                >
                  <span class="text-label-sm font-label-sm font-bold text-tertiary truncate"
                    >Reunión Docente Q3</span
                  >
                  <span class="text-label-sm font-label-sm text-on-surface-variant truncate"
                    >Sala de Profesores</span
                  >
                </div>
                <div
                  class="col-span-2 bg-surface-container-low rounded-lg p-2 flex flex-col justify-center"
                >
                  <span class="text-label-sm font-label-sm text-on-surface font-semibold truncate"
                    >Club Robótica</span
                  >
                  <span class="text-label-sm font-label-sm text-outline truncate">Lab 2</span>
                </div>
              </div>
            </div>

            <div class="flex items-start gap-2 min-h-[44px]">
              <span class="text-label-sm font-label-sm text-outline w-10 text-right pt-0.5"
                >17:00</span
              >
              <div
                class="flex-1 bg-surface-container-low rounded-lg p-1.5 flex items-center justify-between"
              >
                <span class="text-label-sm font-label-sm text-on-surface-variant"
                  >Entrenamientos Deportivos Selección</span
                >
                <span class="text-label-sm font-label-sm text-outline">Canchas</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 3. VISTA DÍA -->
      <div v-show="view === 'day'" class="flex flex-col gap-space-sm w-full">
        <div
          class="bg-surface-container-lowest rounded-2xl p-2 shadow-sm flex items-center justify-between"
        >
          <button
            class="w-7 h-7 flex items-center justify-center text-outline hover:text-on-surface"
            type="button"
          >
            <span class="material-symbols-outlined text-[18px]">chevron_left</span>
          </button>
          <div class="flex items-center gap-2">
            <button
              v-for="day in dayCarousel"
              :key="isoDate(day.date)"
              class="flex flex-col items-center rounded-xl"
              :class="
                day.isSelected
                  ? 'px-3.5 py-1.5 bg-primary text-on-primary shadow-sm scale-105'
                  : 'px-2 py-1 text-outline'
              "
              type="button"
              @click="selectDay(day.date)"
            >
              <span
                class="text-label-sm font-label-sm"
                :class="day.isSelected ? 'text-primary-fixed font-semibold' : ''"
                >{{ day.label }}</span
              >
              <span
                class="text-title-sm font-title-sm"
                :class="day.isSelected ? 'font-bold' : 'font-medium'"
                >{{ day.day }}</span
              >
            </button>
          </div>
          <button
            class="w-7 h-7 flex items-center justify-center text-outline hover:text-on-surface"
            type="button"
          >
            <span class="material-symbols-outlined text-[18px]">chevron_right</span>
          </button>
        </div>

        <!-- Banner de evento todo el día -->
        <div
          class="bg-secondary-container/50 rounded-xl p-2.5 flex items-center justify-between shadow-xs"
        >
          <div class="flex items-center gap-2">
            <div
              class="w-6 h-6 rounded-md bg-secondary text-on-secondary flex items-center justify-center shrink-0"
            >
              <span class="material-symbols-outlined text-[15px]">flag</span>
            </div>
            <span class="text-title-sm font-title-sm font-bold text-on-surface"
              >Día de la Canción Criolla</span
            >
          </div>
          <span class="text-label-sm font-label-sm uppercase font-semibold text-secondary"
            >Feriado Cívico</span
          >
        </div>

        <!-- Timeline detallado (contenido demo) -->
        <div
          class="bg-surface-container-lowest rounded-2xl p-space-md shadow-sm flex flex-col space-y-4 relative"
        >
          <div class="flex items-start gap-3">
            <span class="text-label-sm font-label-sm text-outline w-11 shrink-0 pt-0.5">07:00</span>
            <div class="flex-1 py-1 text-label-sm font-label-sm text-outline italic">
              Ingreso de alumnos y docentes
            </div>
          </div>

          <div class="flex items-start gap-3">
            <span class="text-label-sm font-label-sm font-bold text-on-surface w-11 shrink-0 pt-1"
              >08:00</span
            >
            <div
              class="flex-1 bg-error-container text-on-error-container rounded-xl p-3 shadow-xs flex flex-col gap-1.5"
            >
              <div class="flex items-center justify-between">
                <span
                  class="px-2 py-0.5 rounded-full bg-error text-on-error text-label-sm font-label-sm font-bold"
                  >EXAMEN OFICIAL</span
                >
                <span class="text-label-sm font-label-sm font-semibold text-on-error-container"
                  >08:00 - 10:00 AM</span
                >
              </div>
              <h3 class="text-title-sm font-title-sm font-bold text-on-surface">
                II Examen Bimestral de Matemáticas
              </h3>
              <p class="text-body-sm font-body-sm text-on-surface-variant">
                Evaluación estandarizada que comprende álgebra elemental, geometría euclidiana y
                cálculo mental.
              </p>
              <div class="flex items-center justify-between pt-1 mt-0.5">
                <div class="flex items-center gap-1.5">
                  <span class="material-symbols-outlined text-[16px] text-error">meeting_room</span>
                  <span class="text-label-sm font-label-sm font-medium text-on-surface"
                    >Aula Magna Central</span
                  >
                </div>
                <span class="text-label-sm font-label-sm font-bold text-error">Prof. A. Vega</span>
              </div>
            </div>
          </div>

          <div class="flex items-start gap-3">
            <span class="text-label-sm font-label-sm text-outline w-11 shrink-0">10:00</span>
            <div
              class="flex-1 bg-surface-container-low px-3 py-1.5 rounded-lg flex items-center justify-between"
            >
              <span class="text-label-sm font-label-sm font-semibold text-on-surface-variant"
                >Recreo &amp; Merienda Saludable</span
              >
              <span class="text-label-sm font-label-sm text-outline">10:00 - 10:30</span>
            </div>
          </div>

          <div class="flex items-start gap-3 relative">
            <div class="absolute -left-1 top-3 flex items-center z-20 pointer-events-none">
              <div class="w-3 h-3 rounded-full bg-error animate-ping shrink-0 opacity-75"></div>
            </div>
            <span class="text-label-sm font-label-sm font-bold text-error w-11 shrink-0 pt-1"
              >11:30</span
            >
            <div
              class="flex-1 bg-surface-container-high rounded-xl p-3 shadow-xs flex flex-col gap-1.5"
            >
              <div class="flex items-center justify-between">
                <span
                  class="px-2 py-0.5 rounded-full bg-primary text-on-primary text-label-sm font-label-sm font-bold"
                  >ESCUELA DE PADRES</span
                >
                <span class="text-label-sm font-label-sm font-semibold text-primary"
                  >11:30 - 12:30 PM</span
                >
              </div>
              <h3 class="text-title-sm font-title-sm font-bold text-on-surface">
                Taller: Crianza Digital en la Era de Pantallas
              </h3>
              <p class="text-body-sm font-body-sm text-on-surface-variant">
                Estrategias prácticas de acompañamiento afectivo y límites saludables en redes y
                dispositivos móviles.
              </p>
              <div class="flex items-center justify-between pt-1">
                <div class="flex items-center gap-1.5">
                  <span class="material-symbols-outlined text-[16px] text-primary"
                    >theater_comedy</span
                  >
                  <span class="text-label-sm font-label-sm font-medium text-on-surface"
                    >Auditorio Principal</span
                  >
                </div>
                <span class="text-label-sm font-label-sm font-bold text-secondary"
                  >124 Confirmados</span
                >
              </div>
            </div>
          </div>

          <div class="flex items-start gap-3">
            <span class="text-label-sm font-label-sm text-outline w-11 shrink-0">13:30</span>
            <div class="flex-1 py-1 text-label-sm font-label-sm text-outline italic">
              Horario de Salida Alumnos (Nivel Primaria)
            </div>
          </div>

          <div class="flex items-start gap-3">
            <span class="text-label-sm font-label-sm font-bold text-on-surface w-11 shrink-0 pt-1"
              >15:00</span
            >
            <div class="flex-1 bg-surface-container rounded-xl p-3 shadow-xs flex flex-col gap-1.5">
              <div class="flex items-center justify-between">
                <span
                  class="px-2 py-0.5 rounded-full bg-tertiary text-on-tertiary text-label-sm font-label-sm font-bold"
                  >COORDINACIÓN</span
                >
                <span class="text-label-sm font-label-sm font-semibold text-tertiary"
                  >15:00 - 16:30 PM</span
                >
              </div>
              <h3 class="text-title-sm font-title-sm font-bold text-on-surface">
                Reunión Docente: Evaluación Trimestral Q3
              </h3>
              <p class="text-body-sm font-body-sm text-on-surface-variant">
                Revisión colegiada de promedios ponderados y elaboración del plan de nivelación para
                noviembre.
              </p>
              <div class="flex items-center justify-between pt-1">
                <div class="flex items-center gap-1.5">
                  <span class="material-symbols-outlined text-[16px] text-tertiary">groups</span>
                  <span class="text-label-sm font-label-sm font-medium text-on-surface"
                    >Sala de Profesores</span
                  >
                </div>
                <button
                  class="bg-surface-container-lowest text-primary text-label-sm font-label-sm font-bold px-2 py-0.5 rounded shadow-xs hover:bg-primary hover:text-on-primary transition-colors flex items-center gap-0.5"
                  type="button"
                >
                  <span>Ver Acta</span>
                  <span class="material-symbols-outlined text-[14px]">open_in_new</span>
                </button>
              </div>
            </div>
          </div>

          <div class="flex items-start gap-3">
            <span class="text-label-sm font-label-sm text-outline w-11 shrink-0">17:00</span>
            <div class="flex-1 py-1 text-label-sm font-label-sm text-outline italic">
              Cierre de talleres extracurriculares y biblioteca
            </div>
          </div>

          <div class="flex items-start gap-3">
            <span class="text-label-sm font-label-sm text-outline w-11 shrink-0">18:30</span>
            <div class="flex-1 py-1 text-label-sm font-label-sm text-outline italic">
              Fin de jornada administrativa en campus central
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
