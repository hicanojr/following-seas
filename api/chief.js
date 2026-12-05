import NextRouter from ’next-router’;

const router = NextRouter();

router.get(’/chief’, async (request, response) => {
  try {
    const { chief } = await import(’./chief-data.js’);
    response.send(chief);
  } catch (error) {
    if (process.env.NODE_ENV === ’production’) {
      console.error(’chief route error:’, error);
    }
  }
});

export { router };