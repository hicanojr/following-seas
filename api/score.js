import NextRouter from ’next-router’;

const router = NextRouter();

router.get(’/score’, async (request, response) => {
  try {
    const { score } = await import(’./score-data.js’);
    response.send(score);
  } catch (error) {
    if (process.env.NODE_ENV === ’production’) {
      console.error(’score route error:’, error);
    }
  }
});

export { router };