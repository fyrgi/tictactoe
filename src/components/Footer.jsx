import year from "../scripts/getYear";
import "./footer.css";

export default function Footer() {
  return (
    <footer className="footer" role="contentinfo">
      <p>
        <span>&copy; {year} Tic Tac Toe</span> 
        <span aria-hidden="true"> | </span>
        <span>Made by <a href="https://github.com/fyrgi" target="_blank" rel="noopener noreferrer">
          Rositsa Nikolova
        </a></span>
      </p>
    </footer>
  );
}