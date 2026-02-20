import type { FastifyInstance } from 'fastify'
import { db } from '../database.js'
import z from 'zod'
import { checkSessionIdExists } from '../middlewares/check-session-id-exists.js'
import { randomUUID } from 'node:crypto'

export async function mealRoutes(app: FastifyInstance) {
  // Create Meal
  app.post(
    '/',
    {
      preHandler: [checkSessionIdExists],
    },
    async (req, res) => {
      const getMealParamsSchema = z.object({
        name: z.string(),
        description: z.string(),
        date: z.string().datetime(),
        inDiet: z.boolean().default(false),
      })

      const { name, description, date, inDiet } = getMealParamsSchema.parse(
        req.body,
      )

      const { sessionId } = req.cookies

      const mealCreated = await db('meals')
        .insert({
          id: randomUUID(),
          name,
          description,
          date,
          inDiet,
          session_id: sessionId,
        })
        .returning('*')

      return res.status(201).send(['Meal Created!', mealCreated])
    },
  )

  // List Meals
  app.get(
    '/',
    {
      preHandler: [checkSessionIdExists],
    },
    async (req, res) => {
      const { sessionId } = req.cookies

      const meals = await db('meals').where('session_id', sessionId).select('*')

      return res.status(200).send(['Meals Finded!', meals])
    },
  )

  // View Meal
  app.get(
    '/:id',
    {
      preHandler: [checkSessionIdExists],
    },
    async (req, res) => {
      const getIdSchema = z.object({
        id: z.uuid(),
      })

      const { id } = getIdSchema.parse(req.params)

      const { sessionId } = req.cookies

      const meal = await db('meals')
        .where('id', id)
        .andWhere('session_id', sessionId)
        .first()

      return res.status(200).send(['Meal Finded!', meal])
    },
  )

  // Edit Meal
  app.put(
    '/:id',
    {
      preHandler: [checkSessionIdExists],
    },
    async (req, res) => {
      try {
        const getMealParamsSchema = z.object({
          name: z.string(),
          description: z.string(),
          date: z.string().datetime(),
          inDiet: z.boolean().default(false),
        })

        const { name, description, date, inDiet } = getMealParamsSchema.parse(
          req.body,
        )

        const getIdSchema = z.object({
          id: z.uuid(),
        })

        const { id } = getIdSchema.parse(req.params)

        const { sessionId } = req.cookies

        const editedMeal = await db('meals')
          .where('id', id)
          .andWhere('session_id', sessionId)
          .update({
            name,
            description,
            date,
            inDiet,
          })
          .returning('*')

        return res.status(200).send(['Meal Edited!', editedMeal])
      } catch (error) {
        console.error(error)
        return res.status(500).send(error)
      }
    },
  )

  // Delete Meal
  app.delete(
    '/:id',
    {
      preHandler: [checkSessionIdExists],
    },
    async (req, res) => {
      const getIdSchema = z.object({
        id: z.uuid(),
      })

      const { id } = getIdSchema.parse(req.params)

      const { sessionId } = req.cookies

      const mealDeleted = await db('meals')
        .where('id', id)
        .andWhere('session_id', sessionId)
        .delete()

      return res.status(200).send(['Meal Deleted!', mealDeleted])
    },
  )

  // Get Metrics of a User
  app.get(
    '/metrics',
    {
      preHandler: [checkSessionIdExists],
    },
    async (req, res) => {
      const { sessionId } = req.cookies

      // Quantidade total de refeições registradas

      const mealsTotalCount = await db('meals')
        .where('session_id', sessionId)
        .count('* as total')

      // Quantidade total de refeições dentro da dieta

      const mealsTotalCountinDiet = await db('meals')
        .where('session_id', sessionId)
        .andWhere('inDiet', true)
        .count('* as total')

      // Quantidade total de refeições fora da dieta

      const mealsTotalCountnoDiet = await db('meals')
        .where('session_id', sessionId)
        .andWhere('inDiet', false)
        .count('* as total')

      // Melhor sequência de refeições dentro da dieta

      const meals = await db('meals')
        .select('inDiet')
        .where('session_id', sessionId)
        .orderBy('date', 'asc')

      let bestStreak = 0
      let currentStreak = 0

      meals.forEach((meal) => {
        if (meal.inDiet) {
          currentStreak++
          if (currentStreak > bestStreak) bestStreak = currentStreak
        } else {
          currentStreak = 0
        }
      })

      return res.status(200).send([
        'Metrics Generated',
        {
          'Total of Meals': mealsTotalCount[0].total,
          'Total of Meals in Diet': mealsTotalCountinDiet[0].total,
          'Total of Meals out Diet': mealsTotalCountnoDiet[0].total,
          'Best sequencie of Meals in Diet': bestStreak,
        },
      ])
    },
  )
}
