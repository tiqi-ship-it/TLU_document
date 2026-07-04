//#include <iostream>
//using namespace std;
//int main()
//{
//    int N;
//    double t = 0;
//    cout << "N = "; cin >> N;
//    {
//    	if(N>=0){
//        if (N <= 50)
//            t = N * 1484;
//        else if (N <= 100)
//            t = 50 * 1484 + (N - 50) * 1533;
//        else if (N <= 200)
//            t = 50 * 1484 + 50 * 1533 + (N - 100) * 1786;
//        else if (N <= 300)
//            t = 50 * 1484 + 50 * 1533 + 100 * 1786 + (N - 200) * 2242;
//        else if (N <= 400)
//            t = 50 * 1484 + 50 * 1533 + 100 * 1786 + 100 * 2242 + (N - 300) * 2503;
//        else
//            t = 50 * 1484 + 50 * 1533 + 100 * 1786 + 100 * 2242 + 100 * 2503 + (N - 400) * 2587;
//    	}
//    }
//    cout << "So tien phai nop: " << t;
//}
#include <iostream>
#include <cmath>
using namespace std;
int main () {
	const int muc1 = 50;
	const int muc2 = 100;
	const int muc3 = 200;
	const int muc4 = 300;
	const int muc5 = 400;
	int n;
	cout << "N = ";cin >> n;
	int sotien = 0;
	if(n>=0)
	{
	if(n <= muc1)
		sotien = n * 1484;
	else if (n <= muc2)
		sotien = muc1 * 1484 + (n-muc1) * 1533;
	else if (n <= muc3)
		sotien = muc1 * 1484 + 50 * 1533 + (n-muc2) * 1786;
	else if (n <= muc4)
		sotien = muc1 * 1484 + 50 * 1533 + 100 * 1786 + (n-muc3) * 2242;
	else if (n <= muc5)
		sotien = muc1 * 1484 + 50 * 1533 + 100 * 1786 + 100 * 2242 + (n-muc4) * 2503;
	else
		sotien = muc1 * 1484 + 50 * 1533 + 100 * 1786 + 100 * 2242 + 100 * 2503 + (n-muc5)*2587;
	}
	cout << "So tien phai nop: " << sotien;
	return 0;
}
