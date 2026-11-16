import { beforeEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import StatusPill from '@/modules/superadmin/components/StatusPill.vue'
import StatCard from '@/modules/superadmin/components/StatCard.vue'
import {
  clearSession,
  readStoredToken,
  readStoredUser,
  storeSession,
} from '@/modules/auth/auth.storage'
import {
  formatCurrency,
  formatNumber,
  formatPercent,
  initials,
  monthLabel,
} from '@/shared/utils/format'

describe('format helpers', () => {
  it('formats money, numbers and periods', () => {
    expect(formatCurrency(354.42)).toBe('$354.42')
    expect(formatNumber(38450)).toBe('38,450')
    expect(formatPercent(63.8)).toBe('63.8%')
    expect(monthLabel('2026-11')).toBe('Noviembre 2026')
  })

  it('builds initials from full names', () => {
    expect(initials('Colegio San Ignacio')).toBe('CS')
    expect(initials('Institución Educativa Ejemplo')).toBe('IE')
  })
})

describe('StatusPill', () => {
  it('renders tenant status labels', () => {
    const wrapper = mount(StatusPill, { props: { status: 'grace' } })
    expect(wrapper.text()).toContain('En gracia')
    expect(wrapper.html()).toContain('bg-[#fef3c7]')
  })

  it('renders overdue invoice statuses', () => {
    const wrapper = mount(StatusPill, { props: { status: 'overdue' } })
    expect(wrapper.text()).toContain('Vencido')
    expect(wrapper.html()).toContain('bg-error-container')
  })
})

describe('StatCard', () => {
  it('renders label, value and caption', () => {
    const wrapper = mount(StatCard, {
      props: {
        label: 'Colegios (Tenants)',
        value: '11',
        icon: 'corporate_fare',
        caption: '6 activos · 1 en trial',
      },
    })
    expect(wrapper.text()).toContain('Colegios (Tenants)')
    expect(wrapper.text()).toContain('11')
    expect(wrapper.text()).toContain('6 activos')
  })

  it('hides zero variation and renders positive variation', async () => {
    const wrapper = mount(StatCard, {
      props: { label: 'MRR', value: '$354.42', icon: 'payments', trend: 0 },
    })
    expect(wrapper.text()).not.toContain('0.0%')
    await wrapper.setProps({ trend: 12.4 })
    expect(wrapper.text()).toContain('12.4%')
  })
})

describe('auth storage', () => {
  beforeEach(() => clearSession())

  it('stores remembered sessions in localStorage', () => {
    storeSession(
      'token-1',
      {
        id: '1',
        email: 'superadmin@cygnus.com',
        name: 'Super Admin',
        role: 'super_admin',
        schoolId: null,
      },
      true,
    )
    expect(localStorage.getItem('fawaris_token')).toBe('token-1')
    expect(readStoredToken()).toBe('token-1')
    expect(readStoredUser()?.role).toBe('super_admin')
  })

  it('uses sessionStorage when remember is disabled', () => {
    storeSession(
      'token-2',
      {
        id: '1',
        email: 'superadmin@cygnus.com',
        name: 'Super Admin',
        role: 'super_admin',
        schoolId: null,
      },
      false,
    )
    expect(localStorage.getItem('fawaris_token')).toBeNull()
    expect(sessionStorage.getItem('fawaris_token')).toBe('token-2')
  })
})
