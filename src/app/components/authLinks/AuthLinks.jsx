"use client";

import { useState } from "react";
import styles from "./authLinks.module.css";
import Link from "next/link";
import { signOut, useSession } from "next-auth/react";

const AuthLinks = () => {
  const [open, setOpen] = useState(false);
  const { data: session, status } = useSession();

  const isAdmin = session?.user?.role === "ADMIN";
  const closeMenu = () => setOpen(false);

  return (
    <>
      {/* Links do Desktop */}
      {status === "unauthenticated" ? (
        <Link href="/login" className={styles.link}>
          Login
        </Link>
      ) : (
        <>
          {isAdmin && (
            <>
              <Link href="/admin" className={styles.link}>
                Dashboard
              </Link>
              <Link href="/write" className={styles.link}>
                Write
              </Link>
            </>
          )}
          <span className={styles.link} onClick={() => signOut()}>
            Logout
          </span>
        </>
      )}

      {/* Botão Hambúrguer */}
      <div className={styles.burger} onClick={() => setOpen(!open)}>
        <div className={styles.line}></div>
        <div className={styles.line}></div>
        <div className={styles.line}></div>
      </div>

      {/* Menu Responsivo (Mobile) */}
      {open && (
        <div className={styles.responsiveMenu}>
          <Link href="/" onClick={closeMenu}>
            Inicial
          </Link>
          <Link href="/contato" onClick={closeMenu}>
            Contato
          </Link>
          <Link href="/sobre" onClick={closeMenu}>
            Sobre mim
          </Link>

          {status === "unauthenticated" ? (
            <Link href="/login" onClick={closeMenu}>
              Login
            </Link>
          ) : (
            <>
              {isAdmin && (
                <>
                  <Link href="/admin" onClick={closeMenu}>
                    Dashboard
                  </Link>
                  <Link href="/write" onClick={closeMenu}>
                    Write
                  </Link>
                </>
              )}
              <span
                className={styles.mobileLogout}
                onClick={() => {
                  closeMenu();
                  signOut();
                }}
              >
                Logout
              </span>
            </>
          )}
        </div>
      )}
    </>
  );
};

export default AuthLinks;