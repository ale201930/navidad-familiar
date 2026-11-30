'use client';

import React from 'react';
import Image from 'next/image';
import { Heart, Sparkles, Gift, Search, Coins, HelpCircle } from 'lucide-react';
import CountdownTimer from './CountdownTimer';

interface WelcomeLetterProps {
  onEnter: () => void;
}

export default function WelcomeLetter({ onEnter }: WelcomeLetterProps) {
  return (
    <div className="w-full max-w-xl mx-auto px-4 py-4 sm:py-8 animate-fade-in">
      {/* Decorative top seal */}
      <div className="flex justify-center -mb-5 relative z-20">
        <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-amber-600 via-amber-400 to-amber-200 p-[2px] shadow-lg shadow-amber-950/60 flex items-center justify-center">
          <div className="w-full h-full rounded-full bg-[#1b4332] flex items-center justify-center border border-amber-300/40 text-amber-200">
            <Sparkles className="w-6 h-6 animate-pulse" />
          </div>
        </div>
      </div>

      {/* Main Parchment Letter Card */}
      <div className="relative rounded-3xl bg-[#faf7ee] text-[#1c2e24] shadow-2xl shadow-emerald-950/80 border-2 border-amber-400/50 p-5 sm:p-8 md:p-10 overflow-hidden">
        {/* Holiday header decor */}
        <div className="text-center pb-4 border-b border-amber-800/15 mb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100/80 text-amber-900 text-xs font-semibold tracking-wider uppercase mb-2">
            <span>✨</span> Navidad Familiar 2026 <span>✨</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#143a29] tracking-tight">
            Intercambio del Amigo Secreto
          </h1>
          <p className="text-xs sm:text-sm text-[#3b634f] mt-1 font-medium">
            Para Zoraida, Alexander, Adrian, AdrianJ e Ismer
          </p>
        </div>

        {/* Polaroid Family Photo */}
        <div className="mb-6 relative">
          <div className="bg-white p-3 sm:p-4 rounded-2xl shadow-xl shadow-amber-950/30 border border-amber-800/15 transform -rotate-1 hover:rotate-0 transition-transform duration-300">
            <div className="relative w-full aspect-[4/3] rounded-xl overflow-hidden bg-emerald-950/20">
              <Image
                src="/familia.jpg"
                alt="Nuestra Familia: Zoraida, Alexander, Adrian, AdrianJ e Ismer"
                fill
                priority
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 550px"
              />
            </div>
            <div className="pt-3 text-center">
              <p className="font-serif italic text-xs sm:text-sm text-[#2d4d3c] flex items-center justify-center gap-1.5">
                <Heart className="w-3.5 h-3.5 text-rose-600 fill-rose-600" />
                <span>"La verdadera bendición es que no falta nadie en la mesa."</span>
                <Heart className="w-3.5 h-3.5 text-rose-600 fill-rose-600" />
              </p>
            </div>
          </div>
        </div>

        {/* Countdown Timer */}
        <CountdownTimer />

        {/* Letter Body - With rich emotional resonance and clear guidance */}
        <div className="space-y-4 text-sm sm:text-base leading-relaxed text-[#22392c] font-normal text-justify mt-5">
          <p>
            Antes de que arranque todo esto, quiero pedirles un minuto para hablarles desde el corazón. Sabemos que todo lo que hemos atravesado—la situación del país, los tiempos difíciles y tantas cosas que han pasado—poco a poco nos fue haciendo perder esa costumbre bonita de la Navidad, de celebrar, de ilusionarnos y de vivir nuestras tradiciones como antes. Y precisamente por eso es mi empeño todos los años de poner la Navidad y no dejarla morir, porque es una costumbre que quisiera transmitirle a mis hijos, así como ustedes nos la transmitieron a nosotros.
          </p>

          <p>
            Hoy quiero que miremos más allá de los tropiezos y de las cuentas. Esta Navidad no se mide por lo mucho o lo poco que logramos este año, ni por lo que tuvimos o nos faltó. Sabemos que a veces no vamos a estar de acuerdo unos con otros, pero eso es justamente lo que nos hace personas y nos hace familia; y que por más tropiezos o momentos en que no pensemos igual, sirvan también como un instrumento para pedir disculpas, soltar el orgullo y volvernos a abrazar.
          </p>

          <p>
            La verdadera bendición—la que de verdad nos queda y lo más valioso que tenemos—es darle gracias a Dios porque hoy estamos los cinco juntos: <strong>Zoraida, Alexander, Adrian, AdrianJ e Ismer</strong>, pidiéndole que nos siga manteniendo con salud y prosperidad para poder seguir compartiendo este momento en familia. Al final, los bienes van y vienen, los días duros pasan, pero el cariño que nos damos hoy y las risas que compartimos en esta casa son lo que se queda guardado para siempre en el corazón.
          </p>

          <p className="font-semibold text-[#143a29] pt-2">
            Por eso pensé este juego para que todos participemos sin presión, disfrutando cada paso:
          </p>

          {/* Styled Step-by-Step Cards */}
          <div className="space-y-3 pt-1">
            <div className="flex gap-3 bg-white/70 p-3.5 rounded-xl border border-amber-900/10 shadow-sm">
              <div className="w-9 h-9 rounded-lg bg-emerald-800 text-amber-200 flex-shrink-0 flex items-center justify-center font-bold text-sm shadow">
                <Search className="w-4 h-4" />
              </div>
              <div className="text-xs sm:text-sm">
                <strong className="text-[#143a29] block">1. Primero, la sopa de letras:</strong>
                <span>Al entrar vas a encontrar el nombre de la persona a la que te toca regalar. Es un juego sencillo y divertido para que empiece el misterio y la intriga en silencio.</span>
              </div>
            </div>

            <div className="flex gap-3 bg-white/70 p-3.5 rounded-xl border border-amber-900/10 shadow-sm">
              <div className="w-9 h-9 rounded-lg bg-amber-700 text-amber-100 flex-shrink-0 flex items-center justify-center font-bold text-sm shadow">
                <HelpCircle className="w-4 h-4" />
              </div>
              <div className="text-xs sm:text-sm">
                <strong className="text-[#143a29] block">2. Luego, las pistas, deseos y reacciones:</strong>
                <span>Después de descubrir tu nombre, podrás dejar y ver pistas anónimas, indicar qué te gustaría recibir y reaccionar con emojis para ir adivinando y comentando entre nosotros.</span>
              </div>
            </div>

            <div className="flex gap-3 bg-amber-50/80 p-3.5 rounded-xl border border-amber-300/40 shadow-sm">
              <div className="w-9 h-9 rounded-lg bg-amber-600 text-white flex-shrink-0 flex items-center justify-center font-bold text-sm shadow">
                <Coins className="w-4 h-4" />
              </div>
              <div className="text-xs sm:text-sm">
                <strong className="text-[#92400e] block">3. El regalo de $1 (Simbólico):</strong>
                <span>Es para recordarnos que con poco se puede hacer mucho. Puede ser algo súper sencillo, chiquito, gracioso o creativo, pero hecho con cariño y con ganas de sacar una sonrisa, demostrando que lo bonito de un detalle nunca está en el precio.</span>
              </div>
            </div>

            <div className="flex gap-3 bg-rose-50/80 p-3.5 rounded-xl border border-rose-300/40 shadow-sm">
              <div className="w-9 h-9 rounded-lg bg-[#851e2b] text-white flex-shrink-0 flex items-center justify-center font-bold text-sm shadow">
                <Gift className="w-4 h-4" />
              </div>
              <div className="text-xs sm:text-sm">
                <strong className="text-[#851e2b] block">4. El regalo de $10 (Principal):</strong>
                <span>Es el regalo principal que de verdad nos vamos a dar aquí en la casa, con todo el amor y la intención de alegrar al otro y hacer este momento especial.</span>
              </div>
            </div>
          </div>

          <p className="pt-2 italic text-[#2d4d3c] border-t border-amber-800/10 text-center font-medium">
            No se cohiban ni se compliquen. Lo importante hoy no es el monto, sino el detalle, la sorpresa y la alegría de vivir esto juntos como la familia que somos. Cuando estén listos, entren y que empiece el juego.
          </p>
        </div>

        {/* Big Enter CTA Button */}
        <div className="mt-8 pt-2">
          <button
            onClick={onEnter}
            type="button"
            className="w-full py-4 px-6 rounded-2xl font-bold text-base sm:text-lg text-white bg-gradient-to-r from-[#143a29] via-[#1a4d36] to-[#0f2e20] hover:from-[#1a4d36] hover:to-[#143a29] border-2 border-amber-400/80 shadow-lg shadow-emerald-950/50 transform active:scale-[0.98] transition-all flex items-center justify-center gap-3 cursor-pointer group"
          >
            <span>Entrar al juego</span>
            <span className="text-2xl group-hover:scale-125 transition-transform duration-200">🎄</span>
          </button>
        </div>
      </div>
    </div>
  );
}
