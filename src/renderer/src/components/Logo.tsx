import { JSX } from 'react'

export default function Logo(): JSX.Element {
  return (
    <div className="flex items-center w-auto bg-white p-1  rounded-lg ">
      <img
        src={`${import.meta.env.BASE_URL}COMPRES.svg`}
        alt="logo compres"
        className="h-10 w-30 sm:w-45"
      />
    </div>
  )
}
