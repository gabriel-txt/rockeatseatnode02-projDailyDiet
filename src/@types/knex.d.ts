import type { Knex } from 'knex'

declare module 'knex/types/tables' {
  export interface Tables {
    users: {
      id: string
      name: string
    }
    meals: {
      id: string
      name: string
      date: string
      inDiet: boolean
      session_id?: string
    }
  }
}
