/* eslint-disable no-undef */
/* eslint-disable no-process-env */
import dotenv from 'dotenv';
dotenv.config();

export default {
    API_HOST: process.env.API_HOST,
    API_PORT: process.env.API_PORT,
    API_NEWS_ACTION: process.env.API_NEWS_ACTION,
    API_USERNAME: process.env.API_USERNAME,
    API_PASSWORD: process.env.API_PASSWORD
}