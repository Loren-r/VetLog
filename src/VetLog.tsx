import { RouterProvider } from 'react-router';
import { appRouter } from './app.router';

//import { UserContextProvider } from './context/UserContext';

export const VetLog = () => {
  return (
    //<UserContextProvider>
      <div>
        <RouterProvider router={appRouter} />
      </div>
    //</UserContextProvider>
  );
};
