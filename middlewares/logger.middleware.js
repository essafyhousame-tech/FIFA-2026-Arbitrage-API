const loggerMiddleware = (req, res, next) => {
  const timestamp = new Date().toISOString();
  const { method, originalUrl, ip } = req;
  
  console.log(`[${timestamp}] ${method} ${originalUrl} from ${ip}`);
  
  if (method === 'POST' || method === 'PUT') {
    console.log('Request Body:', JSON.stringify(req.body, null, 2));
  }
  
  next();
};

module.exports = loggerMiddleware;
