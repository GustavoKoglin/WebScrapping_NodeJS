const express = require('express');
const router = express.Router();
const userService = require('../services/userService');
const { adminAuth } = require('../middleware/auth');
const { validateUserRequest, validateBulkUserRequest } = require('../middleware/validation');
const { asyncHandler } = require('../utils/asyncHandler');

/**
 * @swagger
 * components:
 *   schemas:
 *     CreateUserRequest:
 *       type: object
 *       required:
 *         - username
 *         - password
 *       properties:
 *         username:
 *           type: string
 *           example: "newuser"
 *         password:
 *           type: string
 *           example: "securepassword"
 *         plan:
 *           type: string
 *           example: "premium"
 *     BulkCreateUsersRequest:
 *       type: object
 *       required:
 *         - count
 *       properties:
 *         count:
 *           type: integer
 *           minimum: 1
 *           maximum: 1000
 *           example: 100
 *         prefix:
 *           type: string
 *           example: "client"
 *         plan:
 *           type: string
 *           example: "basic"
 *     UserInfo:
 *       type: object
 *       properties:
 *         username:
 *           type: string
 *         plan:
 *           type: string
 *         created_at:
 *           type: string
 *           format: date-time
 *         requests_count:
 *           type: integer
 *         last_request:
 *           type: string
 *           format: date-time
 */

/**
 * @swagger
 * /api/v1/users/create:
 *   post:
 *     summary: Create a single user
 *     description: Create a new user account with username and password
 *     tags:
 *       - User Management
 *     security:
 *       - basicAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateUserRequest'
 *     responses:
 *       201:
 *         description: User created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 username:
 *                   type: string
 *                 plan:
 *                   type: string
 *       400:
 *         description: Bad request or user already exists
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin access required
 */
router.post('/create', adminAuth, validateUserRequest, asyncHandler(async (req, res) => {
  const { username, password, plan = 'basic' } = req.body;
  
  await userService.createUser(username, password, plan);
  
  res.status(201).json({
    message: 'User created successfully',
    username,
    plan
  });
}));

/**
 * @swagger
 * /api/v1/users/bulk-create:
 *   post:
 *     summary: Create multiple users at once
 *     description: Create multiple users with auto-generated credentials
 *     tags:
 *       - User Management
 *     security:
 *       - basicAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/BulkCreateUsersRequest'
 *     responses:
 *       201:
 *         description: Users created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 total_created:
 *                   type: integer
 *                 users:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       username:
 *                         type: string
 *                       password:
 *                         type: string
 *                       plan:
 *                         type: string
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin access required
 */
router.post('/bulk-create', adminAuth, validateBulkUserRequest, asyncHandler(async (req, res) => {
  const { count, prefix = 'user', plan = 'basic' } = req.body;
  
  const createdUsers = await userService.createUsersBulk(count, prefix, plan);
  
  res.status(201).json({
    message: `Created ${createdUsers.length} users successfully`,
    total_created: createdUsers.length,
    users: createdUsers
  });
}));

/**
 * @swagger
 * /api/v1/users/list:
 *   get:
 *     summary: Get list of all users
 *     description: Retrieve a list of all registered users
 *     tags:
 *       - User Management
 *     security:
 *       - basicAuth: []
 *     responses:
 *       200:
 *         description: Successfully retrieved users list
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 total_users:
 *                   type: integer
 *                 users:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/UserInfo'
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin access required
 */
router.get('/list', adminAuth, asyncHandler(async (req, res) => {
  const users = await userService.getAllUsers();
  
  res.json({
    total_users: users.length,
    users
  });
}));

/**
 * @swagger
 * /api/v1/users/{username}:
 *   get:
 *     summary: Get user details
 *     description: Get detailed information about a specific user
 *     tags:
 *       - User Management
 *     security:
 *       - basicAuth: []
 *     parameters:
 *       - in: path
 *         name: username
 *         required: true
 *         schema:
 *           type: string
 *         description: Username to retrieve
 *     responses:
 *       200:
 *         description: Successfully retrieved user details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/UserInfo'
 *       404:
 *         description: User not found
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin access required
 */
router.get('/:username', adminAuth, asyncHandler(async (req, res) => {
  const { username } = req.params;
  
  const user = await userService.getUser(username);
  
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  
  res.json(user);
}));

/**
 * @swagger
 * /api/v1/users/{username}:
 *   delete:
 *     summary: Delete a user
 *     description: Delete a user account
 *     tags:
 *       - User Management
 *     security:
 *       - basicAuth: []
 *     parameters:
 *       - in: path
 *         name: username
 *         required: true
 *         schema:
 *           type: string
 *         description: Username to delete
 *     responses:
 *       200:
 *         description: User deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *       404:
 *         description: User not found
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin access required
 */
router.delete('/:username', adminAuth, asyncHandler(async (req, res) => {
  const { username } = req.params;
  
  const deleted = await userService.deleteUser(username);
  
  if (!deleted) {
    return res.status(404).json({ error: 'User not found' });
  }
  
  res.json({
    message: `User ${username} deleted successfully`
  });
}));

module.exports = router;
