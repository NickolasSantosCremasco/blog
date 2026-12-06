import React from "react";
import styles from "./navbar.module.css";
import AuthLinks from "../authLinks/AuthLinks";
import ThemeToggle from "../themeToggle/ThemeToggle";
import Image from "next/image";
import Link from "next/link";

const Navbar = () => {
    return (
        <div className={styles.container}>
            <div className={styles.social}>
                <a href="https://instagram.com/nickolasdev" target="_blank" rel="noopener noreferrer">
                    <Image src="/instagram.png" alt="instagram" width={24} height={24} />
                </a>
                <a href="https://youtube.com" target="_blank" rel="noopener noreferrer">
                    <Image src="/youtube.png" alt="youtube" width={24} height={24} />
                </a>
                <a href="https://tiktok.com" target="_blank" rel="noopener noreferrer">
                    <Image src="/tiktok.png" alt="tiktok" width={24} height={24} />
                </a>
                <a href="https://facebook.com" target="_blank" rel="noopener noreferrer">
                    <Image src="/facebook.png" alt="facebook" width={24} height={24} />
                </a>
            </div>
            
            <Link href="/" className={styles.logo}>Nickolas Blog</Link>
            
            <div className={styles.links}>
                <ThemeToggle />
                <Link href="/" className={styles.link}>Inicial</Link>
                <Link href="/contact" className={styles.link}>Contato</Link>
                <Link href="/about" className={styles.link}>Sobre mim</Link>
                <AuthLinks />
            </div>
        </div>
    );
};

export default Navbar;