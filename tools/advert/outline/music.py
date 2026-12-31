"""The finished music, as score.py made it, handed to whoever joins the film.   python music.py out.wav"""
import os,sys,subprocess; subprocess.run(['ffmpeg','-v','error','-y','-i',os.path.join(os.path.dirname(os.path.abspath(__file__)),'sound.m4a'),'-ar','48000','-ac','2',sys.argv[1]],check=True)
