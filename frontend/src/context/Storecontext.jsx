import { createContext } from "react";

export const StoreContext=createContext(null)

const StoreContextProvider=(props)=>{
    

    const contextValue={
        
        // Add any global state or functions you want to share across components here
    }
    return (
        <StoreContext.Provider value={contextValue}>
            {props.children}
        </StoreContext.Provider>
    )
}

export default StoreContextProvider;