import axiosInstance from "../axios.config";

export async function getUserProfile() {
    try{
        const response = await axiosInstance.get('/auth/profile');
        return response.data;
    } catch (error) {
        console.error("Error fetching user profile:", error);
        throw error;
    }   
}

export async function registerUser(data: {name: string, email: string, password: string}) {
    try{
        const response = await axiosInstance.post('/auth/register', data);
        return response.data;
    } catch (error) {
        console.error("Registration error:", error);
        throw error;
    }
}

export async function loginUser(data: {email: string, password: string}) {
    try{
        const response = await axiosInstance.post('/auth/login', data);
        return response.data;
    } catch (error) {
        console.error("Login error:", error);
        throw error;
    }
}

export async function logoutUser() {
    try{
        const response = await axiosInstance.post('/auth/logout');
        return response.data;
    } catch (error) {
        console.error("Logout error:", error);
        throw error;
    }
}