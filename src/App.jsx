import { RouterProvider } from 'react-router-dom';
import router from '@/routes';
import { AuthProvider }         from '@/context/AuthContext';
import { UserProvider }         from '@/context/UserContext';
import { CampaignProvider }     from '@/context/CampaignContext';
import { NotificationProvider } from '@/context/NotificationContext';
import { ToastProvider }        from '@/context/ToastContext';
import { ThemeProvider }        from '@/context/ThemeContext';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <UserProvider>
          <CampaignProvider>
            <NotificationProvider>
              <ToastProvider>
                <RouterProvider router={router} />
              </ToastProvider>
            </NotificationProvider>
          </CampaignProvider>
        </UserProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
