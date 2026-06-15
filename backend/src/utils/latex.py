import os
import shutil
import subprocess
import tempfile
from src.utils.logger import log

OUTPUT_DIR = "static/resumes"


def compile_latex(source: str) -> str:
    os.makedirs(OUTPUT_DIR, exist_ok=True)

    with tempfile.TemporaryDirectory() as tmpdir:
        tex_path = os.path.join(tmpdir, "resume.tex")
        pdf_path = os.path.join(tmpdir, "resume.pdf")

        with open(tex_path, "w") as f:
            f.write(source)

        try:
            result = subprocess.run(
                [
                    "pdflatex",
                    "-interaction=nonstopmode",
                    "-output-directory", tmpdir,
                    tex_path,
                ],
                capture_output=True,
                text=True,
                timeout=60,
            )

            if result.returncode != 0:
                log("latex", "err", f"pdflatex failed:\n{result.stdout[-3000:]}")
                raise RuntimeError("LaTeX compilation failed")

            out_name = f"resume_{os.urandom(4).hex()}.pdf"
            out_path = os.path.join(OUTPUT_DIR, out_name)
            shutil.copy(pdf_path, out_path)
            log("latex", "ok", f"Compiled PDF → {out_name}")
            return f"http://localhost:8000/static/resumes/{out_name}"

        except FileNotFoundError:
            raise RuntimeError(
                "pdflatex not found — install TeX Live: brew install basictex"
            )
        except subprocess.TimeoutExpired:
            raise RuntimeError("LaTeX compilation timed out")