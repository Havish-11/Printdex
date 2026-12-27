import { useEffect, useState } from "react";

const STORAGE_KEY = "printdex-theme";

export default function ThemeToggle(){
    const [theme, setTheme] = useState(()=>localStorage.getItem(STORAGE_KEY) || "dark");
    
    useEffect(() => {
        document.documentElement.dataset.theme = theme;
        localStorage.setItem(STORAGE_KEY, theme);
    }, [theme]);

    return(
        <button type="button" className="theme-toggle" onClick={() => setTheme(theme=="dark"?"light":"dark")}>
            {theme==="dark"? "Light Mode": "Dark Mode"}
        </button>
    );
}